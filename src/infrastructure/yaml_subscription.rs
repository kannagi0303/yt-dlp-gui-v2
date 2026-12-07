//! Windows settings subscriptions use the published SharedYAML crate.
//! v2 still owns its settings codec and transaction/commit protocol.
use std::path::Path;

pub(crate) use shared_yaml::{Change as YamlChange, Subscription as YamlWatch};

pub(crate) fn watch(
    path: &Path,
    node: &[&str],
    callback: impl FnMut(YamlChange) + Send + 'static,
) -> Result<YamlWatch, String> {
    shared_yaml::open(path)
        .and_then(|reader| reader.watch(node, callback))
        .map_err(|error| format!("Could not watch {}: {error}", path.display()))
}
