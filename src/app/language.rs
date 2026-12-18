//! One live LocaleYAML catalog shared by GPUI and the state projections.
//! Hold the watcher for the selected language. File events only schedule a redraw.
use crate::i18n::{LanguageSelection, Messages};
use gpui::{App, Global};
use std::{
    cell::{Ref, RefCell},
    rc::Rc,
    sync::Arc,
};

#[derive(Clone)]
pub(crate) struct Languages {
    current: Rc<RefCell<Arc<Messages>>>,
    refresh: smol::channel::Sender<()>,
}
impl Global for Languages {}

impl Languages {
    pub(crate) fn install(selection: LanguageSelection, cx: &mut App) -> Self {
        let (refresh, rx) = smol::channel::bounded(1);
        let languages = Self {
            current: Rc::new(RefCell::new(Self::load(selection, refresh.clone()))),
            refresh,
        };
        cx.spawn(async move |cx| {
            while rx.recv().await.is_ok() {
                cx.update(|cx| cx.refresh_windows());
            }
        })
        .detach();
        cx.set_global(languages.clone());
        languages
    }

    fn load(selection: LanguageSelection, refresh: smol::channel::Sender<()>) -> Arc<Messages> {
        Arc::new(Messages::live(selection.resolve(), move || {
            let _ = refresh.try_send(());
        }))
    }

    pub(crate) fn select(&self, selection: LanguageSelection) {
        self.current
            .replace(Self::load(selection, self.refresh.clone()));
        let _ = self.refresh.try_send(());
    }

    pub(crate) fn current(&self) -> Ref<'_, Arc<Messages>> {
        self.current.borrow()
    }
}

pub(super) fn text(key: &'static str, cx: &App) -> String {
    cx.global::<Languages>().current().text(key)
}
