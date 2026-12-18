//! GPUI rendering of main_tab_template::main_rows. Keep input entities
//! alive across renders so a theme or page change does not replace selection.
use super::{
    gpui_aura::Layers, gpui_main_url::MainUrlRow, gpui_template,
    main_tab_music_panel::gpui_panel::Player, main_tab_output_actions::gpui_output::OutputRow,
    main_tab_template::main_rows, semantic_ui_metrics,
};
use crate::app::{state::AppState, widgets::gpui_url::UrlField};
use gpui::{App, AppContext, Div, Entity, IntoElement, ParentElement, Styled, Window, div};

pub(super) struct MainPage {
    player: Entity<Player>,
    input: MainUrlRow,
    output: OutputRow,
}

impl MainPage {
    pub(super) fn new(model: Entity<AppState>, window: &mut Window, cx: &mut App) -> Self {
        Self {
            player: cx.new(|cx| Player::new(model.clone(), cx)),
            input: MainUrlRow::new(cx.new(|cx| UrlField::new(model, window, cx))),
            output: OutputRow::new(window, cx),
        }
    }

    pub(super) fn render(
        &mut self,
        model: &Entity<AppState>,
        content: impl FnOnce(f32, f32, &mut Window, &mut App) -> gpui::AnyElement,
        layers: &Layers,
        body_size: f32,
        body_height: f32,
        control_height: f32,
        item_spacing: f32,
        window: &mut Window,
        cx: &mut App,
    ) -> Div {
        let gap = semantic_ui_metrics::CLASSIC_GAP * layers.ui_scale;
        let input = self
            .input
            .render(model, body_height, control_height, gap, window, cx);
        let output = self.output.render(model, control_height, gap, window, cx);
        let panel = self.player.update(cx, |player, cx| {
            player.render(model, layers, body_size, item_spacing, window, cx)
        });
        let safe_area = panel.as_ref().map_or(0., |(_, height)| {
            height + semantic_ui_metrics::main_section_vertical_spacing() * layers.ui_scale
        });
        let content = div()
            .relative()
            .size_full()
            .child(content(safe_area, layers.progress, window, cx))
            .children(panel.map(|(panel, _)| panel));
        let rows = main_rows(
            model.read(cx).app_mode(),
            input.into_any_element(),
            content.into_any_element(),
            output.into_any_element(),
        );
        gpui_template::scaled(rows, layers.ui_scale, &mut std::convert::identity).size_full()
    }
}
