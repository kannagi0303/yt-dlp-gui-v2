//! One selected embedded catalog and its optional, live per-executable overrides.
use super::{Language, source::source};
use localeyaml::{Event, I18n, Scope};
use std::path::Path;

const EMBEDDED: &[(&str, &str)] = &[
    ("ar-MA", include_str!("ar-MA.lang")),
    ("de-DE", include_str!("de-DE.lang")),
    ("el-GR", include_str!("el-GR.lang")),
    ("en-US", include_str!("en-US.lang")),
    ("es-ES", include_str!("es-ES.lang")),
    ("fr-FR", include_str!("fr-FR.lang")),
    ("it-IT", include_str!("it-IT.lang")),
    ("ja-JP", include_str!("ja-JP.lang")),
    ("ko-KR", include_str!("ko-KR.lang")),
    ("pl-PL", include_str!("pl-PL.lang")),
    ("pt-BR", include_str!("pt-BR.lang")),
    ("ru-RU", include_str!("ru-RU.lang")),
    ("uk-UA", include_str!("uk-UA.lang")),
    ("zh-CN", include_str!("zh-CN.lang")),
    ("zh-TW", include_str!("zh-TW.lang")),
];

pub(crate) struct Messages(I18n);

impl Messages {
    pub(crate) fn embedded(language: Language) -> Self {
        // v2 resolves Auto and Chinese variants before asking LocaleYAML for a catalog.
        Self(
            I18n::new(language.code(), EMBEDDED).unwrap_or_else(|error| {
                eprintln!("[i18n] {error}");
                I18n::default()
            }),
        )
    }

    pub(crate) fn live(language: Language, refresh: impl Fn() + Send + 'static) -> Self {
        let mut messages = Self::embedded(language);
        if let Ok(exe) = std::env::current_exe() {
            messages.watch(&exe.with_extension("lang"), refresh);
        }
        messages
    }

    fn watch(&mut self, path: &Path, refresh: impl Fn() + Send + 'static) {
        if let Err(error) = self.0.watch(path, move |event| match event {
            Event::Updated => refresh(),
            Event::Invalid => {
                eprintln!("[i18n] Invalid language file, keeping previous translations")
            }
            Event::Stopped => eprintln!("[i18n] Language watcher stopped"),
        }) {
            eprintln!("[i18n] Could not watch language file: {error}");
        }
    }

    pub(crate) fn scope<'a>(&'a self, name: &'a str) -> Scope<'a> {
        self.0.scope(name)
    }

    // Keep the stable dotted IDs used by page templates, state and existing .lang files.
    // Only known IDs may be translated. Never use tool output or a path as a lookup key.
    pub(crate) fn text(&self, id: &str) -> String {
        let Some(english) = source(id) else {
            return id.to_owned();
        };
        let (section, key) = id.rsplit_once('.').unwrap_or(("", id));
        self.scope(section).key(key, english)
    }

    pub(crate) fn format(&self, id: &str, args: &[(&str, &str)]) -> String {
        let Some(english) = source(id) else {
            return id.to_owned();
        };
        let (section, key) = id.rsplit_once('.').unwrap_or(("", id));
        self.scope(section).format(key, english, args)
    }
}
