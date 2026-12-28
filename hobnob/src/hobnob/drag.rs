// Dragging a window: a tool shows where it would snap, and a snapped tool comes loose when pulled away.

use super::Hobnob;
use crate::desktop::{Desktop, Neighbor, WindowId};
use crate::geometry::rect::Rect;
use crate::snapping::find_snap::{find_snap, Snap, Surroundings};

/// Smaller moves are a click with an unsteady hand.
const STEADY: i32 = 4;

pub(super) struct Drag {
    pub id: WindowId,
    start: Rect,
    resizing: bool,
    /// Let go of, but Windows hasn't said where it ended up yet.
    pub ended: bool,
    /// None for a window that isn't one of the tools: it can be snapped to, but never snaps itself.
    around: Option<Around>,
    snap: Option<Snap>,
}

/// What was around when the drag began. Nothing else moves during a drag, so one look is enough.
struct Around {
    neighbors: Vec<Neighbor>,
    screens: Vec<Rect>,
    taken: Vec<Rect>,
}

impl<D: Desktop> Hobnob<D> {
    pub(super) fn start_drag(&mut self, id: WindowId) {
        let Some(look) = self.desktop.look(id) else { return };
        let around = (!self.paused && self.desktop.is_tool(id)).then(|| self.look_around(id));
        self.drag = Some(Drag { id, start: look.rect, resizing: false, ended: false, around, snap: None });
    }

    fn look_around(&self, id: WindowId) -> Around {
        // Tools snapped to this one come along, so it can't snap to them.
        let mine = self.links.all_on(id);
        let snapped = self.links.all().iter().map(|l| l.tool).filter(|t| *t != id && !mine.contains(t));
        Around {
            neighbors: self.desktop.neighbors(id).into_iter().filter(|n| !mine.contains(&n.id)).collect(),
            screens: self.desktop.screens(),
            taken: snapped.filter_map(|t| self.desktop.look(t)).filter(|l| l.is_normal()).map(|l| l.rect).collect(),
        }
    }

    pub(super) fn dragged(&mut self, id: WindowId) {
        let Some(look) = self.desktop.look(id) else { return };
        let Some(drag) = self.drag.as_mut() else { return };
        drag.resizing |= drag.start.was_resized_to(&look.rect);
        if !drag.resizing && !drag.start.is_near(&look.rect, STEADY) {
            self.links.remove(id);
            let snap = drag.around.as_ref().filter(|_| look.is_normal()).and_then(|a| {
                let around = Surroundings { neighbors: &a.neighbors, screens: &a.screens, taken: &a.taken };
                find_snap(&look.rect, look.scale, &around)
            });
            if snap.map(|s| s.landing) != drag.snap.map(|s| s.landing) {
                self.desktop.outline(snap.map(|s| s.landing));
            }
            drag.snap = snap;
        }
        self.follow(id);
    }

    pub(super) fn end_drag(&mut self, id: WindowId) {
        // The last move may not have been heard yet.
        self.dragged(id);
        let Some(mut drag) = self.drag.take() else { return };
        self.desktop.outline(None);
        // With "Show window contents while dragging" off, a window only jumps to its new place after the drag, and
        // Windows can report the end first. So a window that hasn't moved gets until things are still.
        if !drag.ended && self.desktop.look(id).is_some_and(|l| l.rect == drag.start) {
            drag.ended = true;
            self.drag = Some(drag);
            return self.desktop.tell_me_when_still();
        }
        if let Some(snap) = drag.snap {
            self.links.add(id, snap.anchor, snap.side, snap.offset);
            // Together from the start, even if the anchor was partly behind something.
            self.bring_group(id);
        } else if drag.resizing {
            self.keep_new_start(id);
        }
        // Puts it exactly in place: a new snap, or a snapped tool that was only resized or nudged.
        self.go_home(id);
        self.desktop.tell_me_when_still();
    }

    /// After a snapped tool is resized by its top (or left) edge, that edge stays where it was let go.
    fn keep_new_start(&mut self, id: WindowId) {
        let Some(link) = self.links.of(id).cloned() else { return };
        let (Some(anchor), Some(tool)) = (self.desktop.look(link.anchor), self.desktop.look(id)) else { return };
        if let Some(link) = self.links.of_mut(id) {
            link.offset = link.side.span(&tool.rect).0 - link.side.span(&anchor.rect).0;
        }
    }
}
