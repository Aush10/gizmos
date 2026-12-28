// A window's place on the desktop, in screen pixels.

#[derive(Clone, Copy, Debug, PartialEq, Eq, Default)]
pub struct Rect {
    pub left: i32,
    pub top: i32,
    pub right: i32,
    pub bottom: i32,
}

impl Rect {
    /// A rectangle from its top left corner and its size.
    pub fn at(left: i32, top: i32, width: i32, height: i32) -> Rect {
        Rect { left, top, right: left + width, bottom: top + height }
    }

    pub fn width(&self) -> i32 {
        self.right - self.left
    }

    pub fn height(&self) -> i32 {
        self.bottom - self.top
    }

    pub fn area(&self) -> i64 {
        i64::from(self.width().max(0)) * i64::from(self.height().max(0))
    }

    pub fn contains(&self, x: i32, y: i32) -> bool {
        x >= self.left && x < self.right && y >= self.top && y < self.bottom
    }

    /// The part two rectangles share, which has no area when they don't touch.
    pub fn shared_with(&self, other: &Rect) -> Rect {
        let left = self.left.max(other.left);
        let top = self.top.max(other.top);
        Rect { left, top, right: self.right.min(other.right).max(left), bottom: self.bottom.min(other.bottom).max(top) }
    }

    pub fn same_size(&self, other: &Rect) -> bool {
        self.width() == other.width() && self.height() == other.height()
    }

    /// True when every edge is within `slack` pixels of the other's.
    pub fn is_near(&self, other: &Rect, slack: i32) -> bool {
        (self.left - other.left).abs() <= slack
            && (self.top - other.top).abs() <= slack
            && (self.right - other.right).abs() <= slack
            && (self.bottom - other.bottom).abs() <= slack
    }

    /// True when `later` is this window after someone pulled one of its edges or corners. The opposite edges stay
    /// put then, which tells it apart from a window that changed size by moving to a screen with another scale.
    pub fn was_resized_to(&self, later: &Rect) -> bool {
        !self.same_size(later)
            && (self.left == later.left || self.right == later.right)
            && (self.top == later.top || self.bottom == later.bottom)
    }
}
