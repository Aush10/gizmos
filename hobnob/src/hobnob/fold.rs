// Minimizing a window takes its snapped tools along, and restoring it brings them back.

use super::Hobnob;
use crate::desktop::{Desktop, WindowId};

impl<D: Desktop> Hobnob<D> {
    pub(super) fn fold(&mut self, id: WindowId) {
        for tool in self.links.all_on(id) {
            // One that was already minimized or hidden by hand stays that way when the window comes back.
            if self.desktop.look(tool).is_some_and(|l| l.shown && !l.minimized) {
                self.desktop.minimize(tool);
                if let Some(link) = self.links.of_mut(tool) {
                    link.folded = true;
                }
            }
        }
    }

    pub(super) fn unfold(&mut self, id: WindowId) {
        if let Some(link) = self.links.of_mut(id) {
            link.folded = false;
        }
        for tool in self.links.all_on(id) {
            if let Some(link) = self.links.of_mut(tool).filter(|l| l.folded) {
                link.folded = false;
                self.desktop.restore(tool);
            }
        }
        self.follow(id);
        self.desktop.tell_me_when_still();
    }
}
