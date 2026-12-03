/// Application assets and recovery state are partitioned by compiled artifact.
/// Both artifacts still use the same installation root and dependency updater.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, serde::Deserialize, serde::Serialize)]
#[serde(rename_all = "snake_case")]
pub(super) enum AppUpdateTarget {
    #[default]
    Gui,
    Host,
}

impl AppUpdateTarget {
    pub(super) const CURRENT: Self = if cfg!(feature = "desktop") { Self::Gui } else { Self::Host };

    pub(super) fn asset(self) -> &'static str {
        match self {
            Self::Gui => "yt-dlp-gui.exe",
            Self::Host => "yt-dlp-host.exe",
        }
    }

    pub(super) fn workspace(self) -> &'static str {
        match self {
            Self::Gui => "app",
            Self::Host => "host-app",
        }
    }

    pub(super) fn pending(self) -> &'static str {
        match self {
            Self::Gui => "pending_app_update.yaml",
            Self::Host => "pending_host_update.yaml",
        }
    }

    pub(super) fn installed(self) -> &'static str {
        match self {
            Self::Gui => "installed_app_version.yaml",
            Self::Host => "installed_host_version.yaml",
        }
    }
}
