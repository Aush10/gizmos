// Once windows are still, checks that every snapped tool is where it belongs.

use super::Hobnob;
use crate::desktop::{Desktop, WindowId};

/// Rounding on scaled screens can leave a window a pixel or two off.
const CLOSE_ENOUGH: i32 = 2;
const MOST_TRIES: u8 = 3;

impl<D: Desktop> Hobnob<D> {
    pub(super) fn settle(&mut self) {
        match &self.drag {
            Some(drag) if drag.ended => self.end_drag(drag.id),
            Some(_) => return,
            None => {}
        }
        let tools: Vec<WindowId> = self.links.all().iter().map(|l| l.tool).collect();
        for tool in tools {
            self.check(tool);
        }
    }

    fn check(&mut self, tool: WindowId) {
        let Some(link) = self.links.of(tool).cloned() else { return };
        let (Some(anchor), Some(now)) = (self.desktop.look(link.anchor), self.desktop.look(tool)) else {
            // One of them closed without us hearing about it.
            let gone = if self.desktop.look(tool).is_none() { tool } else { link.anchor };
            return self.forget(gone);
        };
        if !anchor.is_normal() || !now.shown || now.minimized {
            return;
        }
        let home = link.home(&anchor.rect, &now.rect);
        let is_home = !now.maximized && now.rect.is_near(&home, CLOSE_ENOUGH);
        match link.tries {
            _ if is_home => self.set_tries(tool, None),
            // We moved it and it isn't there yet, for example because the screens have different scaling.
            Some(tries) if tries < MOST_TRIES && !now.maximized => {
                self.go_home(tool);
                self.set_tries(tool, Some(tries + 1));
            }
            // It was in place and something else moved it, such as Win+Left. That's a way of pulling it loose.
            _ => {
                self.links.remove(tool);
            }
        }
    }

    fn set_tries(&mut self, tool: WindowId, tries: Option<u8>) {
        if let Some(link) = self.links.of_mut(tool) {
            link.tries = tries;
        }
    }
}
