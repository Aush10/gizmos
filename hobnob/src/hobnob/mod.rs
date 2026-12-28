// The Hobnob itself: hears what windows do and decides what to do about it.
// Each file here handles one kind of thing that can happen.

mod drag;
mod fold;
mod follow;
mod settle;

use crate::desktop::{Desktop, WindowId};
use crate::snapping::links::Links;
use drag::Drag;

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Event {
    /// Someone took hold of a window to move or resize it.
    DragStarted(WindowId),
    /// A window changed place or size, by hand or by a program.
    Moved(WindowId),
    DragEnded(WindowId),
    Minimized(WindowId),
    Restored(WindowId),
    /// A hidden window came back.
    Shown(WindowId),
    /// Someone switched to this window.
    CameToFront(WindowId),
    Closed(WindowId),
    /// Windows have been still for a moment.
    Settled,
}

pub struct Hobnob<D: Desktop> {
    pub desktop: D,
    links: Links,
    drag: Option<Drag>,
    paused: bool,
}

impl<D: Desktop> Hobnob<D> {
    pub fn new(desktop: D) -> Hobnob<D> {
        Hobnob { desktop, links: Links::default(), drag: None, paused: false }
    }

    pub fn hear(&mut self, event: Event) {
        match event {
            Event::DragStarted(id) => self.start_drag(id),
            Event::Moved(id) => self.window_moved(id),
            Event::DragEnded(id) => self.end_drag(id),
            Event::Minimized(id) => self.fold(id),
            Event::Restored(id) => self.unfold(id),
            Event::Shown(id) => self.follow(id),
            Event::CameToFront(id) => self.bring_group(id),
            Event::Closed(id) => self.forget(id),
            Event::Settled => self.settle(),
        }
    }

    pub fn links(&self) -> &Links {
        &self.links
    }

    /// The windows worth watching: anything snapped, and the one being dragged.
    pub fn watched(&self) -> Vec<WindowId> {
        let mut ids = self.links.windows();
        ids.extend(self.drag.as_ref().map(|d| d.id));
        ids
    }

    pub fn is_paused(&self) -> bool {
        self.paused
    }

    /// Pausing lets go of everything. Windows stay where they are.
    pub fn set_paused(&mut self, paused: bool) {
        self.paused = paused;
        if paused {
            self.let_go_of_all();
        }
    }

    pub fn let_go_of_all(&mut self) {
        for link in self.links.all().iter().filter(|l| l.folded) {
            self.desktop.restore(link.tool);
        }
        self.links.clear();
        self.drag = None;
        self.desktop.outline(None);
    }

    fn window_moved(&mut self, id: WindowId) {
        if self.drag.as_ref().is_some_and(|d| d.id == id && d.ended) {
            self.end_drag(id);
        } else if self.drag.as_ref().is_some_and(|d| d.id == id) {
            self.dragged(id);
        } else if self.links.of(id).is_none() {
            self.follow(id);
        }
        // A snapped tool that moved without being dragged is looked at once things are still.
        self.desktop.tell_me_when_still();
    }

    fn bring_group(&mut self, id: WindowId) {
        let group: Vec<WindowId> = self.links.group_of(id).into_iter().filter(|w| *w != id).collect();
        if !group.is_empty() {
            self.desktop.bring_along(id, &group);
        }
    }

    fn forget(&mut self, id: WindowId) {
        if self.drag.as_ref().is_some_and(|d| d.id == id) {
            self.drag = None;
            self.desktop.outline(None);
        }
        self.links.remove(id);
        for tool in self.links.on(id) {
            // Without this, a tool minimized along with a window that then closed would be lost in the taskbar.
            if self.links.remove(tool).is_some_and(|l| l.folded) {
                self.desktop.restore(tool);
            }
        }
    }
}
