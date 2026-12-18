#[path = "gallery_item_feedback.rs"]
pub(super) mod feedback;
mod fields {
    use crate::domain::GalleryQueueItem;
    use crate::infrastructure::resolve_output_dir;
    use std::path::{Path, PathBuf};
    pub(in crate::app::ui) fn output_folder(
        gallery: &GalleryQueueItem,
        output: Option<&str>,
    ) -> Option<PathBuf> {
        let mut parents = gallery
            .download_artifacts
            .iter()
            .filter_map(|a| a.path.parent());
        let mut common = parents.next().map(Path::to_path_buf);
        for parent in parents {
            while common
                .as_ref()
                .is_some_and(|folder| !parent.starts_with(folder))
            {
                common = common.and_then(|folder| folder.parent().map(Path::to_path_buf));
            }
        }
        common.or_else(|| {
            output.map(Path::new).and_then(|path| {
                if path.is_dir() {
                    Some(path.to_path_buf())
                } else {
                    path.parent().map(Path::to_path_buf)
                }
            })
        })
    }
    pub(in crate::app::ui) fn folder_display(
        folder: Option<&Path>,
        destination: &str,
        language: crate::i18n::Language,
    ) -> String {
        let Some(folder) = folder else {
            return crate::i18n::text(language, "gallery.folder_pending").to_owned();
        };
        let root = resolve_output_dir(destination).ok();
        let relative = root
            .as_deref()
            .and_then(|root| folder.strip_prefix(root).ok());
        match relative {
            Some(path) if path.as_os_str().is_empty() => {
                crate::i18n::text(language, "main.target_folder").to_owned()
            }
            Some(path) => format!(
                "{}{}",
                path.components().collect::<PathBuf>().display(),
                std::path::MAIN_SEPARATOR
            ),
            None => folder.display().to_string(),
        }
    }
}
