// What the Hobnob needs from the desktop. The real one is in `win32/`; tests use a pretend one.

use crate::geometry::rect::Rect;

/// Windows' own number for a window.
pub type WindowId = isize;

/// How a window looks right now.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Look {
    /// The edges a person sees, without the invisible border Windows adds for resizing.
    pub rect: Rect,
    /// False when it's hidden or on another virtual desktop.
    pub shown: bool,
    pub minimized: bool,
    pub maximized: bool,
    /// Always on top of ordinary windows.
    pub on_top: bool,
    /// Screen scaling: 1.0 is 100%.
    pub scale: f64,
}

impl Look {
    /// On screen at its normal size, so other windows can sit beside it.
    pub fn is_normal(&self) -> bool {
        self.shown && !self.minimized && !self.maximized
    }
}

/// A window that a tool might snap to, or that covers one.
#[derive(Clone, Copy, Debug)]
pub struct Neighbor {
    pub id: WindowId,
    pub rect: Rect,
    /// False for windows that only get in the way, such as a maximized one.
    pub can_hold: bool,
}

pub trait Desktop {
    /// None once the window is gone.
    fn look(&self, id: WindowId) -> Option<Look>;
    /// True for Gizmo, Thingamabob and any other tool of the set.
    fn is_tool(&self, id: WindowId) -> bool;
    /// Every visible window except `moving`, front to back.
    fn neighbors(&self, moving: WindowId) -> Vec<Neighbor>;
    /// The usable part of each screen, without the taskbar.
    fn screens(&self) -> Vec<Rect>;
    /// Moves a window so its visible top left corner is at `to`'s. Never changes its size.
    fn place(&mut self, id: WindowId, to: Rect);
    /// Shows where a tool will land, or hides that again.
    fn outline(&mut self, at: Option<Rect>);
    fn minimize(&mut self, id: WindowId);
    fn restore(&mut self, id: WindowId);
    /// Brings `group` up to where `front` is, without taking the keyboard away from it.
    fn bring_along(&mut self, front: WindowId, group: &[WindowId]);
    /// Asks for `Event::Settled` once windows have been still for a moment.
    fn tell_me_when_still(&mut self);
}
