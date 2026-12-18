//! Offline website branding from one shared asset catalog.
//! This lookup never determines extractor support or video/playlist scope.



#[path = "site_icon_assets.rs"]
mod assets;
pub(crate) use assets::SiteIcon;

pub(crate) fn site_icon_for_url(input: &str) -> Option<SiteIcon> {
    let url = reqwest::Url::parse(input.trim()).ok()?;
    if !matches!(url.scheme(), "http" | "https") {
        return None;
    }
    let host = url.host_str()?.to_ascii_lowercase();
    assets::SITE_ICONS.iter().copied().find(|icon| {
        icon.hosts().iter().any(|domain| {
            host == *domain
                || host
                    .strip_suffix(domain)
                    .is_some_and(|prefix| prefix.ends_with('.'))
        })
    })
}



pub(crate) fn yt_dlp_site_icon(extractor_key: &str) -> Option<SiteIcon> {
    let key = extractor_key.trim().to_ascii_lowercase();
    assets::SITE_ICONS.iter().copied().find(|icon| {
        icon.extractor_prefixes()
            .iter()
            .any(|prefix| key.starts_with(prefix))
    })
}

#[cfg(windows)]
pub(crate) fn gpui_site_icon(icon: SiteIcon) -> std::sync::Arc<gpui::Image> {
    let format = match icon.file().rsplit_once(".").map(|(_, ext)| ext) {
        Some("ico") => gpui::ImageFormat::Ico,
        Some("svg") => gpui::ImageFormat::Svg,
        _ => gpui::ImageFormat::Png,
    };
    std::sync::Arc::new(gpui::Image::from_bytes(format, icon.bytes().to_vec()))
}
