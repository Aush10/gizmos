// Is the edge a tool would snap to one you can see, or is it behind another window?

use crate::desktop::Neighbor;
use crate::geometry::{rect::Rect, side::Side};

const SPOTS: i32 = 9;

/// Checks spots along the stretch where the two would touch. More than half must be uncovered.
pub fn is_edge_in_view(anchor: &Rect, side: Side, from: i32, to: i32, in_front: &[Neighbor]) -> bool {
    let seen = (0..SPOTS)
        .map(|i| from + (to - from) * (2 * i + 1) / (2 * SPOTS))
        .map(|along| side.just_inside(anchor, along))
        .filter(|(x, y)| !in_front.iter().any(|w| w.rect.contains(*x, *y)))
        .count();
    seen * 2 > SPOTS as usize
}
