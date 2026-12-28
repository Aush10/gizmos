// A pretend desktop, so the Hobnob's decisions can be tested without real windows.
#![allow(dead_code)]

use hobnob::desktop::{Desktop, Look, Neighbor, WindowId};
use hobnob::geometry::rect::Rect;
use hobnob::hobnob::{Event, Hobnob};
use std::collections::HashMap;

pub const CHROME: WindowId = 1;
pub const GIZMO: WindowId = 2;
pub const THINGAMABOB: WindowId = 3;
pub const WORD: WindowId = 4;

#[derive(Default)]
pub struct PretendDesktop {
    pub looks: HashMap<WindowId, Look>,
    /// Front to back.
    pub order: Vec<WindowId>,
    pub outline: Option<Rect>,
    pub brought: Vec<(WindowId, Vec<WindowId>)>,
    /// Windows that ignore being moved.
    pub stubborn: Vec<WindowId>,
}

impl Desktop for PretendDesktop {
    fn look(&self, id: WindowId) -> Option<Look> {
        self.looks.get(&id).copied()
    }
    fn is_tool(&self, id: WindowId) -> bool {
        id == GIZMO || id == THINGAMABOB
    }
    fn neighbors(&self, moving: WindowId) -> Vec<Neighbor> {
        let others = self.order.iter().filter(|id| **id != moving);
        others
            .filter_map(|id| self.look(*id).map(|l| (*id, l)))
            .filter(|(_, l)| l.shown && !l.minimized)
            .map(|(id, l)| Neighbor { id, rect: l.rect, can_hold: !l.maximized })
            .collect()
    }
    fn screens(&self) -> Vec<Rect> {
        vec![Rect::at(0, 0, 1920, 1040)]
    }
    fn place(&mut self, id: WindowId, to: Rect) {
        if !self.stubborn.contains(&id) {
            let look = self.looks.get_mut(&id).unwrap();
            look.rect = Rect::at(to.left, to.top, look.rect.width(), look.rect.height());
        }
    }
    fn outline(&mut self, at: Option<Rect>) {
        self.outline = at;
    }
    fn minimize(&mut self, id: WindowId) {
        self.looks.get_mut(&id).unwrap().minimized = true;
    }
    fn restore(&mut self, id: WindowId) {
        self.looks.get_mut(&id).unwrap().minimized = false;
    }
    fn bring_along(&mut self, front: WindowId, group: &[WindowId]) {
        self.brought.push((front, group.to_vec()));
    }
    fn tell_me_when_still(&mut self) {}
}

/// Chrome in the middle, Gizmo and Thingamabob loose below it.
pub fn desk() -> Hobnob<PretendDesktop> {
    let mut desktop = PretendDesktop::default();
    add(&mut desktop, CHROME, Rect::at(400, 100, 800, 600));
    add(&mut desktop, GIZMO, Rect::at(0, 760, 300, 200));
    add(&mut desktop, THINGAMABOB, Rect::at(1500, 760, 400, 250));
    Hobnob::new(desktop)
}

/// Adds a window behind the others.
pub fn add(desktop: &mut PretendDesktop, id: WindowId, rect: Rect) {
    let look = Look { rect, shown: true, minimized: false, maximized: false, on_top: false, scale: 1.0 };
    desktop.looks.insert(id, look);
    desktop.order.push(id);
}

pub fn rect(hobnob: &Hobnob<PretendDesktop>, id: WindowId) -> Rect {
    hobnob.desktop.looks[&id].rect
}

pub fn change(hobnob: &mut Hobnob<PretendDesktop>, id: WindowId, to: Rect) {
    hobnob.desktop.looks.get_mut(&id).unwrap().rect = to;
    hobnob.hear(Event::Moved(id));
}

/// Holds the window by its title bar and moves its top left corner, without letting go.
pub fn hold(hobnob: &mut Hobnob<PretendDesktop>, id: WindowId, left: i32, top: i32) {
    hobnob.hear(Event::DragStarted(id));
    let now = rect(hobnob, id);
    change(hobnob, id, Rect::at(left, top, now.width(), now.height()));
}

pub fn drag(hobnob: &mut Hobnob<PretendDesktop>, id: WindowId, left: i32, top: i32) {
    hold(hobnob, id, left, top);
    hobnob.hear(Event::DragEnded(id));
    hobnob.hear(Event::Settled);
}

/// Pulls edges or corners until the window looks like `to`.
pub fn resize(hobnob: &mut Hobnob<PretendDesktop>, id: WindowId, to: Rect) {
    hobnob.hear(Event::DragStarted(id));
    change(hobnob, id, to);
    hobnob.hear(Event::DragEnded(id));
    hobnob.hear(Event::Settled);
}
