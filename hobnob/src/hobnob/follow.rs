// Keeps snapped tools beside their window when it moves or changes size.

use super::Hobnob;
use crate::desktop::{Desktop, WindowId};
use crate::geometry::rect::Rect;

impl<D: Desktop> Hobnob<D> {
    /// Puts everything snapped to this window where it belongs, and this window too if it's snapped.
    pub(super) fn follow(&mut self, id: WindowId) {
        let dragged = self.drag.as_ref().is_some_and(|d| d.id == id);
        if self.links.of(id).is_some() && !dragged {
            self.go_home(id);
        } else if let Some(look) = self.desktop.look(id).filter(|l| l.is_normal()) {
            self.bring_tools(id, look.rect);
        }
    }

    /// Moves a snapped tool to its place, then the tools snapped to it.
    pub(super) fn go_home(&mut self, tool: WindowId) {
        let Some(look) = self.desktop.look(tool).filter(|l| l.is_normal()) else { return };
        let mut now = look.rect;
        if let Some(link) = self.links.of(tool) {
            let Some(anchor) = self.desktop.look(link.anchor).filter(|l| l.is_normal()) else { return };
            now = link.home(&anchor.rect, &look.rect);
            self.send(tool, now);
        }
        self.bring_tools(tool, now);
    }

    fn bring_tools(&mut self, anchor: WindowId, rect: Rect) {
        for tool in self.links.on(anchor) {
            let Some(look) = self.desktop.look(tool).filter(|l| l.is_normal()) else { continue };
            let Some(link) = self.links.of(tool) else { continue };
            let home = link.home(&rect, &look.rect);
            self.send(tool, home);
            self.bring_tools(tool, home);
        }
    }

    fn send(&mut self, tool: WindowId, to: Rect) {
        self.desktop.place(tool, to);
        if let Some(link) = self.links.of_mut(tool) {
            link.tries = Some(0);
        }
        self.desktop.tell_me_when_still();
    }
}
