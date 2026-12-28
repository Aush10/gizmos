// Works out which window a dragged tool is close enough to snap to, and exactly where it would land.

use super::is_edge_in_view::is_edge_in_view;
use crate::desktop::{Neighbor, WindowId};
use crate::geometry::{
    rect::Rect,
    side::{Side, SIDES},
};

/// How close two edges must come, in pixels at 100% scaling.
const REACH: f64 = 24.0;

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Snap {
    pub anchor: WindowId,
    pub side: Side,
    /// How far along the anchor's edge the tool starts.
    pub offset: i32,
    pub landing: Rect,
}

pub struct Surroundings<'a> {
    /// Front to back.
    pub neighbors: &'a [Neighbor],
    pub screens: &'a [Rect],
    /// Tools already snapped somewhere, which a new one shouldn't land on.
    pub taken: &'a [Rect],
}

/// The closest edge within reach, or None. When two are equally close, the window in front wins.
pub fn find_snap(tool: &Rect, scale: f64, around: &Surroundings) -> Option<Snap> {
    let reach = (REACH * scale).round() as i32;
    let mut best: Option<(i32, Snap)> = None;
    for (depth, neighbor) in around.neighbors.iter().enumerate().filter(|(_, n)| n.can_hold) {
        for side in SIDES {
            let gap = side.gap(&neighbor.rect, tool);
            if gap > reach || best.is_some_and(|(closest, _)| gap >= closest) {
                continue;
            }
            let Some((from, to)) = touching_stretch(&neighbor.rect, tool, side) else { continue };
            let offset = line_up(&neighbor.rect, tool, side, reach);
            let landing = side.place(&neighbor.rect, tool, offset);
            if is_edge_in_view(&neighbor.rect, side, from, to, &around.neighbors[..depth])
                && is_mostly_on_screen(&landing, around.screens)
                && !around.taken.iter().any(|t| overlaps(&landing, t, reach))
            {
                best = Some((gap, Snap { anchor: neighbor.id, side, offset, landing }));
            }
        }
    }
    best.map(|(_, snap)| snap)
}

/// The stretch where the two run alongside each other, if it's at least a quarter of the shorter one.
fn touching_stretch(anchor: &Rect, tool: &Rect, side: Side) -> Option<(i32, i32)> {
    let (a, t) = (side.span(anchor), side.span(tool));
    let (from, to) = (a.0.max(t.0), a.1.min(t.1));
    let shorter = (a.1 - a.0).min(t.1 - t.0);
    (to - from >= (shorter / 4).max(1)).then_some((from, to))
}

/// Lines the tool up with the start or end of the edge when it's near one, and otherwise leaves it where it is.
fn line_up(anchor: &Rect, tool: &Rect, side: Side, reach: i32) -> i32 {
    let (a, t) = (side.span(anchor), side.span(tool));
    if (t.0 - a.0).abs() <= reach {
        0
    } else if (t.1 - a.1).abs() <= reach {
        (a.1 - a.0) - (t.1 - t.0)
    } else {
        t.0 - a.0
    }
}

fn is_mostly_on_screen(landing: &Rect, screens: &[Rect]) -> bool {
    let visible: i64 = screens.iter().map(|s| landing.shared_with(s).area()).sum();
    visible * 10 >= landing.area() * 6
}

/// True when they share more than a sliver in both directions.
fn overlaps(a: &Rect, b: &Rect, sliver: i32) -> bool {
    let shared = a.shared_with(b);
    shared.width() > sliver && shared.height() > sliver
}
