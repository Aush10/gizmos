// Remembers which tool is snapped to which window.

use crate::desktop::WindowId;
use crate::geometry::{rect::Rect, side::Side};

#[derive(Clone, Debug, PartialEq)]
pub struct Link {
    pub tool: WindowId,
    pub anchor: WindowId,
    pub side: Side,
    pub offset: i32,
    /// How often the tool was put back without getting there. None once it has arrived.
    pub tries: Option<u8>,
    /// Minimized by the Hobnob because its anchor was.
    pub folded: bool,
}

#[derive(Default)]
pub struct Links {
    all: Vec<Link>,
}

impl Links {
    /// Snaps a tool to a window, letting go of whatever it was snapped to before.
    pub fn add(&mut self, tool: WindowId, anchor: WindowId, side: Side, offset: i32) {
        self.remove(tool);
        self.all.push(Link { tool, anchor, side, offset, tries: Some(0), folded: false });
    }

    pub fn remove(&mut self, tool: WindowId) -> Option<Link> {
        let at = self.all.iter().position(|l| l.tool == tool)?;
        Some(self.all.remove(at))
    }

    pub fn clear(&mut self) {
        self.all.clear();
    }

    pub fn of(&self, tool: WindowId) -> Option<&Link> {
        self.all.iter().find(|l| l.tool == tool)
    }

    pub fn of_mut(&mut self, tool: WindowId) -> Option<&mut Link> {
        self.all.iter_mut().find(|l| l.tool == tool)
    }

    pub fn all(&self) -> &[Link] {
        &self.all
    }

    /// The tools snapped straight to this window.
    pub fn on(&self, anchor: WindowId) -> Vec<WindowId> {
        self.all.iter().filter(|l| l.anchor == anchor).map(|l| l.tool).collect()
    }

    /// The tools snapped to this window, the tools snapped to those, and so on.
    pub fn all_on(&self, anchor: WindowId) -> Vec<WindowId> {
        let mut found = self.on(anchor);
        let mut next = 0;
        while next < found.len() {
            found.extend(self.on(found[next]));
            next += 1;
        }
        found
    }

    /// Every window that moves with this one, itself included. Just itself when nothing is snapped.
    pub fn group_of(&self, id: WindowId) -> Vec<WindowId> {
        let mut root = id;
        while let Some(link) = self.of(root) {
            root = link.anchor;
        }
        let mut group = vec![root];
        group.extend(self.all_on(root));
        group
    }

    /// Every window that is part of a link.
    pub fn windows(&self) -> Vec<WindowId> {
        let mut ids: Vec<WindowId> = self.all.iter().flat_map(|l| [l.tool, l.anchor]).collect();
        ids.sort_unstable();
        ids.dedup();
        ids
    }
}

impl Link {
    /// Where the tool belongs, given where its anchor is.
    pub fn home(&self, anchor: &Rect, tool: &Rect) -> Rect {
        self.side.place(anchor, tool, self.offset)
    }
}
