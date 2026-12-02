//! Display-only Windows Shell file previews. No delivery authority or file handles
//! leave this module. Call only on a background thread, never inside the delivery gate.
use std::path::Path;
use std::sync::atomic::AtomicBool;

#[derive(Default)]
pub(crate) struct DeliveryMediaProperties {
    pub(crate) dimensions: Option<(u32, u32)>,
    pub(crate) frame_rate_milli: Option<u32>,
    pub(crate) duration_100ns: Option<u64>,
    pub(crate) audio_bitrate: Option<u32>,
    pub(crate) audio_sample_rate: Option<u32>,
    pub(crate) audio_channels: Option<u32>,
}

pub(crate) struct DeliveryThumbnail {
    pub(crate) width: usize,
    pub(crate) height: usize,
    // Shell's 32-bit bitmap alpha is premultiplied; opaque when no alpha exists.
    pub(crate) rgba: Vec<u8>,
}

#[derive(Default)]
pub(crate) struct DeliveryFilePreview {
    pub(crate) thumbnail: Option<DeliveryThumbnail>,
    pub(crate) properties: DeliveryMediaProperties,
}

impl DeliveryFilePreview {
    pub(crate) fn needs_retry(&self) -> bool {
        self.thumbnail.is_none() || self.properties.dimensions.is_none()
            || self.properties.duration_100ns.is_none()
    }
}

impl DeliveryMediaProperties {
    pub(crate) fn merge_missing(&mut self, newer: Self) {
        self.dimensions = self.dimensions.or(newer.dimensions);
        self.frame_rate_milli = self.frame_rate_milli.or(newer.frame_rate_milli);
        self.duration_100ns = self.duration_100ns.or(newer.duration_100ns);
        self.audio_bitrate = self.audio_bitrate.or(newer.audio_bitrate);
        self.audio_sample_rate = self.audio_sample_rate.or(newer.audio_sample_rate);
        self.audio_channels = self.audio_channels.or(newer.audio_channels);
    }
}

#[cfg(not(windows))]
pub(crate) fn read_delivery_file_preview(_: &Path, _: u32, _: bool, _: &AtomicBool) -> DeliveryFilePreview {
    DeliveryFilePreview::default()
}

#[cfg(windows)]
pub(crate) use windows_preview::read_delivery_file_preview;

#[cfg(windows)]
mod windows_preview {
    use super::*;
    use std::{fs, mem::size_of, os::windows::ffi::OsStrExt, path::{Component, Prefix}, sync::atomic::Ordering};
    use windows::core::PCWSTR;
    use windows::Win32::Foundation::{PROPERTYKEY, SIZE};
    use windows::Win32::Graphics::Gdi::{
        BITMAP, BITMAPINFO, BITMAPINFOHEADER, BI_RGB, DIB_RGB_COLORS, HBITMAP, HDC, HGDIOBJ,
        CreateCompatibleDC, DeleteDC, DeleteObject, GetDIBits, GetObjectW,
    };
    use windows::Win32::System::Com::{CoCreateInstance, CoInitializeEx, CoUninitialize, CLSCTX_INPROC_SERVER, COINIT_APARTMENTTHREADED};
    use windows::Win32::System::Com::StructuredStorage::PropVariantToUInt64;
    use windows::Win32::UI::Shell::{IShellItem, IShellItemImageFactory, IThumbnailCache, LocalThumbnailCache,
        SHCreateItemFromParsingName, SIIGBF_ICONONLY, SIIGBF_RESIZETOFIT, SIIGBF_THUMBNAILONLY, WTS_EXTRACTDONOTCACHE};
    use windows::Win32::UI::Shell::PropertiesSystem::{
        IPropertyStore, PSGetPropertyKeyFromName, SHGetPropertyStoreFromParsingName, GPS_DEFAULT,
    };

    struct ComApartment;
    impl ComApartment {
        fn enter() -> Option<Self> {
            unsafe { CoInitializeEx(None, COINIT_APARTMENTTHREADED) }.ok().ok()?;
            Some(Self)
        }
    }
    impl Drop for ComApartment {
        fn drop(&mut self) { unsafe { CoUninitialize() }; }
    }

    struct Bitmap(HBITMAP);
    impl Drop for Bitmap {
        fn drop(&mut self) { let _ = unsafe { DeleteObject(HGDIOBJ(self.0.0)) }; }
    }
    struct MemoryDc(HDC);
    impl Drop for MemoryDc {
        fn drop(&mut self) { let _ = unsafe { DeleteDC(self.0) }; }
    }

    pub(crate) fn read_delivery_file_preview(path: &Path, requested_pixels: u32, thumbnail_only: bool, stop: &AtomicBool) -> DeliveryFilePreview {
        if stop.load(Ordering::Acquire) || !fs::symlink_metadata(path).is_ok_and(|m| {
            m.is_file() && !crate::infrastructure::runtime_paths::cache_metadata_is_link(&m)
        }) {
            return DeliveryFilePreview::default();
        }
        let Ok(path) = path.canonicalize() else { return DeliveryFilePreview::default(); };
        let Some(wide) = shell_parsing_name(&path) else { return DeliveryFilePreview::default(); };
        let Some(_apartment) = ComApartment::enter() else { return DeliveryFilePreview::default(); };
        let path = PCWSTR(wide.as_ptr());
        let thumbnail = if stop.load(Ordering::Acquire) { None } else { read_thumbnail(path, requested_pixels, thumbnail_only, stop) };
        let properties = if stop.load(Ordering::Acquire) { DeliveryMediaProperties::default() } else { read_properties(path, stop) };
        DeliveryFilePreview { thumbnail, properties }
    }

    fn shell_parsing_name(path: &Path) -> Option<Vec<u16>> {
        let mut wide: Vec<u16> = path.as_os_str().encode_wide().collect();
        if let Some(Component::Prefix(prefix)) = path.components().next() {
            // Rust canonicalizes to verbatim paths. The Shell parser expects
            // ordinary drive or UNC names and rejects their verbatim prefixes.
            match prefix.kind() {
                Prefix::VerbatimDisk(_) | Prefix::VerbatimUNC(..) => {
                    // Win32 normalizes these components on ordinary paths.
                    // A preview must never open a different file as a result.
                    if path.components().any(|part| match part {
                        Component::Normal(name) => {
                            name.encode_wide().any(|c| c == u16::from(b'/'))
                                || name.encode_wide().last().is_some_and(|c| c == u16::from(b'.') || c == u16::from(b' '))
                        }
                        Component::CurDir | Component::ParentDir => true,
                        _ => false,
                    }) {
                        return None;
                    }
                    match prefix.kind() {
                        Prefix::VerbatimDisk(_) => { wide.drain(..4); }
                        Prefix::VerbatimUNC(..) => { wide.drain(2..8); }
                        _ => unreachable!(),
                    }
                }
                Prefix::Verbatim(_) | Prefix::DeviceNS(_) => return None,
                _ => {}
            }
        }
        wide.push(0);
        Some(wide)
    }

    fn read_thumbnail(path: PCWSTR, requested_pixels: u32, thumbnail_only: bool, stop: &AtomicBool) -> Option<DeliveryThumbnail> {
        let size = requested_pixels.clamp(32, 512) as i32;
        let size = SIZE { cx: size, cy: size };
        let factory: IShellItemImageFactory = unsafe { SHCreateItemFromParsingName(path, None) }.ok()?;
        if stop.load(Ordering::Acquire) { return None; }
        let flags = if thumbnail_only { SIIGBF_THUMBNAILONLY } else { SIIGBF_RESIZETOFIT };
        let bitmap = unsafe { factory.GetImage(size, flags) }
            .or_else(|error| if stop.load(Ordering::Acquire) { Err(error) } else if thumbnail_only {
                extract_shell_thumbnail(path, size.cx as u32).ok_or(error)
            } else {
                unsafe { factory.GetImage(size, SIIGBF_ICONONLY) }
            }).ok()?;
        let bitmap = Bitmap(bitmap);
        // Release the provider before converting pixels; only the GDI bitmap remains.
        drop(factory);
        bitmap_pixels(&bitmap)
    }

    fn extract_shell_thumbnail(path: PCWSTR, pixels: u32) -> Option<HBITMAP> {
        let item: IShellItem = unsafe { SHCreateItemFromParsingName(path, None) }.ok()?;
        let cache: IThumbnailCache = unsafe { CoCreateInstance(&LocalThumbnailCache, None, CLSCTX_INPROC_SERVER) }.ok()?;
        let mut bitmap = None;
        // The staged filename is temporary. Ask the Explorer provider to
        // extract the image without retaining a cache entry for this name.
        unsafe { cache.GetThumbnail(&item, pixels, WTS_EXTRACTDONOTCACHE, Some(&mut bitmap), None, None) }.ok()?;
        unsafe { bitmap?.Detach() }.ok()
    }

    fn bitmap_pixels(bitmap: &Bitmap) -> Option<DeliveryThumbnail> {
        let mut details = BITMAP::default();
        let copied = unsafe { GetObjectW(HGDIOBJ(bitmap.0.0), size_of::<BITMAP>() as i32,
            Some((&mut details as *mut BITMAP).cast())) };
        if copied != size_of::<BITMAP>() as i32 { return None; }
        let (width, height) = (details.bmWidth, details.bmHeight.checked_abs()?);
        if !(1..=1024).contains(&width) || !(1..=1024).contains(&height) { return None; }
        let dc = unsafe { CreateCompatibleDC(None) };
        if dc.0.is_null() { return None; }
        let dc = MemoryDc(dc);
        let mut info = BITMAPINFO::default();
        info.bmiHeader = BITMAPINFOHEADER {
            biSize: size_of::<BITMAPINFOHEADER>() as u32,
            biWidth: width, biHeight: -height, biPlanes: 1, biBitCount: 32,
            biCompression: BI_RGB.0, ..Default::default()
        };
        let (width, height) = (width as usize, height as usize);
        let mut rgba = vec![0u8; width * height * 4];
        let lines = unsafe { GetDIBits(dc.0, bitmap.0, 0, height as u32,
            Some(rgba.as_mut_ptr().cast()), &mut info, DIB_RGB_COLORS) };
        if lines != height as i32 { return None; }
        let has_alpha = details.bmBitsPixel == 32 && rgba.chunks_exact(4).any(|p| p[3] != 0);
        for pixel in rgba.chunks_exact_mut(4) {
            pixel.swap(0, 2); // BGRA -> RGBA
            if !has_alpha { pixel[3] = 255; }
        }
        Some(DeliveryThumbnail { width, height, rgba })
    }

    fn read_properties(path: PCWSTR, stop: &AtomicBool) -> DeliveryMediaProperties {
        let store: IPropertyStore = match unsafe { SHGetPropertyStoreFromParsingName(path, None, GPS_DEFAULT) } {
            Ok(store) => store,
            Err(_) => return DeliveryMediaProperties::default(),
        };
        let read = |name: PCWSTR| -> Option<u64> {
            if stop.load(Ordering::Acquire) { return None; }
            let mut key = PROPERTYKEY::default();
            unsafe { PSGetPropertyKeyFromName(name, &mut key) }.ok()?;
            let value = unsafe { store.GetValue(&key) }.ok()?;
            if value.is_empty() { return None; }
            unsafe { PropVariantToUInt64(&value) }.ok().filter(|v| *v != 0)
        };
        let read_u32 = |name| read(name).and_then(|v| u32::try_from(v).ok());
        let dimensions = read_u32(windows::core::w!("System.Video.FrameWidth"))
            .zip(read_u32(windows::core::w!("System.Video.FrameHeight")))
            .or_else(|| read_u32(windows::core::w!("System.Image.HorizontalSize"))
                .zip(read_u32(windows::core::w!("System.Image.VerticalSize"))));
        DeliveryMediaProperties {
            dimensions,
            frame_rate_milli: read_u32(windows::core::w!("System.Video.FrameRate")),
            duration_100ns: read(windows::core::w!("System.Media.Duration")),
            audio_bitrate: read_u32(windows::core::w!("System.Audio.EncodingBitrate")),
            audio_sample_rate: read_u32(windows::core::w!("System.Audio.SampleRate")),
            audio_channels: read_u32(windows::core::w!("System.Audio.ChannelCount")),
        }
    }
}
