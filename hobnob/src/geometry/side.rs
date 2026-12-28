// The four sides of a window that another one can sit against.

use super::rect::Rect;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Side {
    Right,
    Left,
    Below,
    Above,
}

pub const SIDES: [Side; 4] = [Side::Right, Side::Left, Side::Below, Side::Above];

impl Side {
    /// How far apart the two edges are that would touch if `tool` sat on this side of `anchor`.
    pub fn gap(self, anchor: &Rect, tool: &Rect) -> i32 {
        match self {
            Side::Right => tool.left - anchor.right,
            Side::Left => anchor.left - tool.right,
            Side::Below => tool.top - anchor.bottom,
            Side::Above => anchor.top - tool.bottom,
        }
        .abs()
    }

    /// Where a window runs along the touching edge: top to bottom beside, left to right above or below.
    pub fn span(self, rect: &Rect) -> (i32, i32) {
        match self {
            Side::Right | Side::Left => (rect.top, rect.bottom),
            Side::Below | Side::Above => (rect.left, rect.right),
        }
    }

    /// `tool` moved against this side of `anchor`, starting `offset` pixels along the edge.
    pub fn place(self, anchor: &Rect, tool: &Rect, offset: i32) -> Rect {
        let (width, height) = (tool.width(), tool.height());
        match self {
            Side::Right => Rect::at(anchor.right, anchor.top + offset, width, height),
            Side::Left => Rect::at(anchor.left - width, anchor.top + offset, width, height),
            Side::Below => Rect::at(anchor.left + offset, anchor.bottom, width, height),
            Side::Above => Rect::at(anchor.left + offset, anchor.top - height, width, height),
        }
    }

    /// The spot just inside `anchor`'s edge, `along` pixels down or across the screen.
    pub fn just_inside(self, anchor: &Rect, along: i32) -> (i32, i32) {
        const INSIDE: i32 = 2;
        match self {
            Side::Right => (anchor.right - INSIDE, along),
            Side::Left => (anchor.left + INSIDE, along),
            Side::Below => (along, anchor.bottom - INSIDE),
            Side::Above => (along, anchor.top + INSIDE),
        }
    }
}
