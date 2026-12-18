//! Registration is separate from the Native Messaging data path.
use serde::Serialize;

use super::browser_native_messaging::EXTENSION_ID;

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BrowserIntegrationStatus {
    pub enabled: bool,
    pub chrome_registered: bool,
    pub brave_registered: bool,
    pub edge_registered: bool,
    pub owned_by_host: bool,
    pub extension_id: &'static str,
    pub manifest_path: String,
}

#[cfg(all(windows, not(feature = "desktop")))]
pub(crate) use super::config::BrowserIntegrationOwner;
#[cfg(all(windows, not(feature = "desktop")))]
pub(crate) use windows::{MenuRegistration, menu_registration, register_standalone_host};
#[cfg(windows)]
pub use windows::{
    browser_integration_status, select_gui_owner, set_browser_integration_enabled,
    synchronize_browser_integration,
};

#[cfg(not(windows))]
pub fn browser_integration_status() -> Result<BrowserIntegrationStatus, String> {
    Err("Browser integration currently supports Windows only.".to_owned())
}

#[cfg(not(windows))]
pub fn synchronize_browser_integration() -> Result<BrowserIntegrationStatus, String> {
    browser_integration_status()
}

#[cfg(not(windows))]
pub fn set_browser_integration_enabled(_: bool) -> Result<BrowserIntegrationStatus, String> {
    browser_integration_status()
}

#[cfg(not(windows))]
pub fn select_gui_owner() -> Result<BrowserIntegrationStatus, String> {
    browser_integration_status()
}

#[cfg(windows)]
mod windows {
    use super::*;
    use serde_json::{Value, json};
    use std::{
        fs,
        io::ErrorKind,
        path::{Path, PathBuf},
    };
    use winreg::{
        RegKey,
        enums::{HKEY_CURRENT_USER, KEY_QUERY_VALUE, KEY_SET_VALUE},
    };

    use crate::infrastructure::{
        app_update_files::{ensure_update_directory, plain_file_exists, validate_update_directory},
        browser_native_messaging::{EXTENSION_ORIGIN, HOST_NAME},
        config::{BrowserIntegrationOwner, runtime_config_file_path, update_cache},
        runtime_paths::application_root,
        yaml_store::{lock_operation, write_bytes_atomically},
    };

    const BROWSERS: [&str; 3] = [
        r"Google\Chrome",
        r"BraveSoftware\Brave-Browser",
        r"Microsoft\Edge",
    ];
    #[cfg(not(debug_assertions))]
    const HOST_EXE: &str = "yt-dlp-host.exe";

    struct Registration {
        manifest: PathBuf,
        hive: RegKey,
        software: String,
    }

    struct Snapshot {
        manifest: Option<Vec<u8>>,
        registered: [Option<String>; 3],
    }

    impl Registration {
        fn current() -> Result<Self, String> {
            let local = std::env::var_os("LOCALAPPDATA").ok_or("LOCALAPPDATA is unavailable.")?;
            Ok(Self {
                manifest: PathBuf::from(local)
                    .join("yt-dlp-gui-v2")
                    .join("NativeMessaging")
                    .join(format!("{HOST_NAME}.json")),
                hive: RegKey::predef(HKEY_CURRENT_USER),
                software: "Software".into(),
            })
        }

        fn key(&self, browser: &str) -> String {
            format!(
                r"{}\{browser}\NativeMessagingHosts\{HOST_NAME}",
                self.software
            )
        }

        fn read_value(&self, browser: &str) -> std::io::Result<Option<String>> {
            match self
                .hive
                .open_subkey_with_flags(self.key(browser), KEY_QUERY_VALUE)
                .and_then(|key| key.get_value(""))
            {
                Ok(value) => Ok(Some(value)),
                Err(error) if error.kind() == ErrorKind::NotFound => Ok(None),
                Err(error) => Err(error),
            }
        }

        fn write_value(&self, browser: &str, value: Option<&str>) -> std::io::Result<()> {
            if let Some(value) = value {
                let (key, _) = self.hive.create_subkey(self.key(browser))?;
                return key.set_value("", &value);
            }
            match self
                .hive
                .open_subkey_with_flags(self.key(browser), KEY_SET_VALUE)
                .and_then(|key| key.delete_value(""))
            {
                Ok(()) => Ok(()),
                Err(error) if error.kind() == ErrorKind::NotFound => Ok(()),
                Err(error) => Err(error),
            }
        }

        fn snapshot(&self) -> Result<Snapshot, String> {
            validate_update_directory(self.manifest.parent().expect("manifest has parent"), true)?;
            let manifest = if plain_file_exists(&self.manifest)? {
                Some(
                    fs::read(&self.manifest)
                        .map_err(|e| format!("Cannot read Host manifest: {e}"))?,
                )
            } else {
                None
            };
            let mut registered = [None, None, None];
            for (slot, browser) in registered.iter_mut().zip(BROWSERS) {
                *slot = self
                    .read_value(browser)
                    .map_err(|e| format!("Cannot read {browser} registration: {e}"))?;
            }
            Ok(Snapshot {
                manifest,
                registered,
            })
        }

        fn ensure_owned(&self, previous: &Snapshot, root: &Path) -> Result<(), String> {
            if previous
                .registered
                .iter()
                .flatten()
                .any(|value| !same_path(Path::new(value), &self.manifest))
            {
                return Err("The browser Host ID is registered with a different manifest.".into());
            }
            if let Some(bytes) = &previous.manifest {
                let value: Value = serde_json::from_slice(bytes)
                    .map_err(|e| format!("Cannot verify the existing Host manifest: {e}"))?;
                let exe = value["path"]
                    .as_str()
                    .map(Path::new)
                    .filter(|path| path.is_absolute())
                    .ok_or("Existing Host manifest has no absolute executable path.")?;
                let current = std::env::current_exe()
                    .and_then(|exe| exe.canonicalize())
                    .ok();
                match exe.canonicalize() {
                    Ok(path)
                        if !path.parent().is_some_and(|parent| same_path(parent, root))
                            && !current
                                .as_ref()
                                .is_some_and(|current| same_path(current, &path))
                            && !is_workspace_build_executable(root, &path) =>
                    {
                        return Err(format!(
                            "The browser Host ID belongs to another installation: {}",
                            exe.display()
                        ));
                    }
                    Ok(_) => {}
                    Err(error) if error.kind() == ErrorKind::NotFound => {}
                    Err(error) => {
                        return Err(format!(
                            "Cannot verify the previous Host executable: {error}"
                        ));
                    }
                }
            }
            Ok(())
        }

        fn write_manifest(&self, bytes: Option<&[u8]>) -> Result<(), String> {
            if let Some(bytes) = bytes {
                ensure_update_directory(self.manifest.parent().expect("manifest has parent"))?;
                plain_file_exists(&self.manifest)?;
                return write_bytes_atomically(&self.manifest, bytes);
            }
            match fs::remove_file(&self.manifest) {
                Ok(()) => Ok(()),
                Err(error) if error.kind() == ErrorKind::NotFound => Ok(()),
                Err(error) => Err(format!("Cannot remove Host manifest: {error}")),
            }
        }

        fn status(&self, snapshot: &Snapshot, exe: &Path) -> BrowserIntegrationStatus {
            let registered = snapshot.registered.each_ref().map(|entry| {
                entry
                    .as_deref()
                    .is_some_and(|path| same_path(Path::new(path), &self.manifest))
            });
            BrowserIntegrationStatus {
                enabled: registered.iter().all(|value| *value)
                    && snapshot
                        .manifest
                        .as_deref()
                        .is_some_and(|bytes| manifest_matches(bytes, exe)),
                chrome_registered: registered[0],
                brave_registered: registered[1],
                edge_registered: registered[2],
                owned_by_host: false,
                extension_id: EXTENSION_ID,
                manifest_path: self.manifest.display().to_string(),
            }
        }

        fn change(
            &self,
            previous: &Snapshot,
            exe: &Path,
            enabled: bool,
            commit: impl FnOnce() -> Result<(), String>,
        ) -> Result<BrowserIntegrationStatus, String> {
            let mut bytes = serde_json::to_vec_pretty(&json!({
                "name": HOST_NAME, "description": "yt-dlp GUI browser integration",
                "path": exe, "type": "stdio", "allowed_origins": [EXTENSION_ORIGIN],
            }))
            .map_err(|e| format!("Cannot serialize the Host manifest: {e}"))?;
            bytes.push(b'\n');
            let already_current = if enabled {
                self.status(previous, exe).enabled
            } else {
                previous.manifest.is_none() && previous.registered.iter().all(Option::is_none)
            };
            if already_current {
                commit()?;
                return Ok(self.status(previous, exe));
            }
            let replacement = enabled.then_some(bytes.as_slice());
            let path = self
                .manifest
                .to_str()
                .ok_or("Native Host manifest path is not valid Unicode.")?;
            let target = enabled.then_some(path);
            let mut written = 0;
            let mut manifest_written = false;
            let result = (|| {
                for browser in BROWSERS {
                    self.write_value(browser, target)
                        .map_err(|e| format!("Cannot update {browser} registration: {e}"))?;
                    written += 1;
                }
                self.write_manifest(replacement)?;
                manifest_written = true;
                commit()
            })();
            if let Err(error) = result {
                let mut rollback_errors = Vec::new();
                if manifest_written {
                    if let Err(err) = self.write_manifest(previous.manifest.as_deref()) {
                        rollback_errors.push(err);
                    }
                }
                for (browser, old) in BROWSERS.into_iter().zip(&previous.registered).take(written) {
                    if let Err(err) = self.write_value(browser, old.as_deref()) {
                        rollback_errors.push(format!("{browser}: {err}"));
                    }
                }
                return if rollback_errors.is_empty() {
                    Err(error)
                } else {
                    Err(format!(
                        "{error}\nRegistration rollback failed: {}",
                        rollback_errors.join(", ")
                    ))
                };
            }
            Ok(self.status(
                &Snapshot {
                    manifest: enabled.then_some(bytes),
                    registered: std::array::from_fn(|_| target.map(str::to_owned)),
                },
                exe,
            ))
        }
    }

    fn same_path(left: &Path, right: &Path) -> bool {
        left.as_os_str().eq_ignore_ascii_case(right.as_os_str())
    }

    #[cfg(debug_assertions)]
    const DEV_HOST: &str = r"target\debug\yt-dlp-host.exe";
    #[cfg(debug_assertions)]
    const LEGACY_DEV_HOST: &str = r"target\host\debug\yt-dlp-host.exe";
    #[cfg(debug_assertions)]
    const LEGACY_CARGO_HOST: &str = r"target\host\debug\yt-dlp-gui.exe";

    fn host_executable(root: &Path) -> PathBuf {
        #[cfg(debug_assertions)]
        let relative_path = DEV_HOST;
        #[cfg(not(debug_assertions))]
        let relative_path = HOST_EXE;
        root.join(relative_path)
    }

    #[cfg(debug_assertions)]
    fn is_workspace_build_executable(root: &Path, path: &Path) -> bool {
        let Ok(relative) = path.strip_prefix(root) else {
            return false;
        };
        // Match the canonical path so a linked build directory cannot claim
        // an executable from outside this workspace.
        [
            r"target\debug\yt-dlp-gui.exe",
            LEGACY_CARGO_HOST,
            DEV_HOST,
            LEGACY_DEV_HOST,
            r"target\release\yt-dlp-host.exe",
            r"target\release\yt-dlp-gui.exe",
            r"target\host\release\yt-dlp-host.exe",
            r"dist\yt-dlp-gui.exe",
            r"dist\yt-dlp-host.exe",
        ]
        .iter()
        .any(|candidate| same_path(Path::new(candidate), relative))
    }

    #[cfg(not(debug_assertions))]
    fn is_workspace_build_executable(_: &Path, _: &Path) -> bool {
        false
    }

    fn manifest_matches(bytes: &[u8], exe: &Path) -> bool {
        serde_json::from_slice::<Value>(bytes).is_ok_and(|value| {
            value["name"].as_str() == Some(HOST_NAME)
                && value["type"].as_str() == Some("stdio")
                && value["path"]
                    .as_str()
                    .is_some_and(|path| same_path(Path::new(path), exe))
                && value["allowed_origins"] == json!([EXTENSION_ORIGIN])
        })
    }

    fn owner_executable(owner: BrowserIntegrationOwner, root: &Path) -> Result<PathBuf, String> {
        match owner {
            #[cfg(feature = "desktop")]
            BrowserIntegrationOwner::Gui => std::env::current_exe().map_err(|e| e.to_string()),
            #[cfg(not(feature = "desktop"))]
            BrowserIntegrationOwner::Gui => Ok(root.join(if cfg!(debug_assertions) {
                r"target\debug\yt-dlp-gui.exe"
            } else {
                "yt-dlp-gui.exe"
            })),
            BrowserIntegrationOwner::Host => Ok(host_executable(root)),
        }
    }

    pub fn browser_integration_status() -> Result<BrowserIntegrationStatus, String> {
        let registration = Registration::current()?;
        let config =
            update_cache::read_config_from_path(&runtime_config_file_path())?.unwrap_or_default();
        let exe = owner_executable(config.browser_integration_owner, &application_root())?;
        let mut status = registration.status(&registration.snapshot()?, &exe);
        status.owned_by_host = config.browser_integration_owner == BrowserIntegrationOwner::Host;
        status.enabled =
            config.browser_integration_enabled && status.enabled && plain_file_exists(&exe)?;
        Ok(status)
    }

    pub fn synchronize_browser_integration() -> Result<BrowserIntegrationStatus, String> {
        reconcile(None, None)
    }

    pub fn set_browser_integration_enabled(
        enabled: bool,
    ) -> Result<BrowserIntegrationStatus, String> {
        reconcile(None, Some(enabled))
    }

    pub fn select_gui_owner() -> Result<BrowserIntegrationStatus, String> {
        reconcile(Some(BrowserIntegrationOwner::Gui), Some(true))
    }

    fn reconcile(
        owner: Option<BrowserIntegrationOwner>,
        enabled: Option<bool>,
    ) -> Result<BrowserIntegrationStatus, String> {
        // The shared Registry ID is locked before the install-local YAML and manifest.
        let _operation =
            lock_operation("native-messaging-registration").map_err(|e| e.to_string())?;
        let guard = update_cache::lock_config_file(&runtime_config_file_path())?;
        let mut config = update_cache::read_config_locked(&guard)?.unwrap_or_default();
        let previous_config = (
            config.browser_integration_owner,
            config.browser_integration_enabled,
        );
        config.browser_integration_owner = owner.unwrap_or(config.browser_integration_owner);
        config.browser_integration_enabled = enabled.unwrap_or(config.browser_integration_enabled);
        let root = application_root();
        let registration = Registration::current()?;
        let previous = registration.snapshot()?;
        // A renamed or removed Host remains the selected owner until the user
        // makes a different choice. Do not silently register the GUI instead.
        let exe = owner_executable(config.browser_integration_owner, &root)?;
        if config.browser_integration_enabled && !plain_file_exists(&exe)? {
            return Err(format!(
                "The selected browser Host executable is missing: {}",
                exe.display()
            ));
        }
        registration.ensure_owned(&previous, &root.canonicalize().map_err(|e| e.to_string())?)?;
        let mut status =
            registration.change(&previous, &exe, config.browser_integration_enabled, || {
                if previous_config
                    != (
                        config.browser_integration_owner,
                        config.browser_integration_enabled,
                    )
                {
                    update_cache::write_config_to_path_locked(&guard, &config)?;
                }
                Ok(())
            })?;
        status.owned_by_host = config.browser_integration_owner == BrowserIntegrationOwner::Host;
        Ok(status)
    }

    #[cfg(not(feature = "desktop"))]
    pub(crate) fn register_standalone_host() -> Result<(), String> {
        let root = application_root();
        let exe = host_executable(&root);
        let current = std::env::current_exe().map_err(|e| e.to_string())?;
        if !plain_file_exists(&exe)?
            || !exe
                .canonicalize()
                .and_then(|expected| {
                    current
                        .canonicalize()
                        .map(|actual| same_path(&actual, &expected))
                })
                .map_err(|error| error.to_string())?
        {
            #[cfg(debug_assertions)]
            return Err("Run build.cmd 2 to register the development Host.".into());
            #[cfg(not(debug_assertions))]
            return Err(format!("Run the packaged {HOST_EXE} to register it."));
        }
        reconcile(Some(BrowserIntegrationOwner::Host), Some(true))?;
        Ok(())
    }

    #[cfg(not(feature = "desktop"))]
    pub(crate) struct MenuRegistration {
        pub owner: Option<BrowserIntegrationOwner>,
        pub registered: bool,
        pub host_available: bool,
        pub gui_available: bool,
    }

    // Opening the menu is observational. Only explicit actions call reconcile.
    #[cfg(not(feature = "desktop"))]
    pub(crate) fn menu_registration() -> Result<MenuRegistration, String> {
        let root = application_root();
        let registration = Registration::current()?;
        let snapshot = registration.snapshot()?;
        registration.ensure_owned(&snapshot, &root.canonicalize().map_err(|e| e.to_string())?)?;
        let host = host_executable(&root);
        let gui = owner_executable(BrowserIntegrationOwner::Gui, &root)?;
        let current_host_registered = registration.status(&snapshot, &host).enabled;
        let host_registered = current_host_registered;
        #[cfg(debug_assertions)]
        let host_registered = host_registered || [LEGACY_CARGO_HOST, LEGACY_DEV_HOST]
            .iter()
            .any(|path| registration.status(&snapshot, &root.join(path)).enabled);
        let owner = if host_registered {
            Some(BrowserIntegrationOwner::Host)
        } else if registration.status(&snapshot, &gui).enabled {
            Some(BrowserIntegrationOwner::Gui)
        } else {
            None
        };
        let current = std::env::current_exe().map_err(|e| e.to_string())?;
        Ok(MenuRegistration {
            owner,
            registered: snapshot.registered.iter().any(Option::is_some) || snapshot.manifest.is_some(),
            // Allow replacing a legacy registration without unregistering first.
            host_available: !current_host_registered && same_path(&current, &host) && plain_file_exists(&host)?,
            gui_available: !same_path(&current, &gui) && plain_file_exists(&gui).unwrap_or(false),
        })
    }
}
