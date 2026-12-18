use crate::infrastructure::OutputFileActionMode;
pub(super) fn output_file_action_mode_label_key(mode: OutputFileActionMode) -> &'static str {
    match mode {
        OutputFileActionMode::Menu => "options.file_action.show_menu",
        OutputFileActionMode::OpenFolder => "item.open_folder",
        OutputFileActionMode::OpenFile => "item.open_file",
    }
}
