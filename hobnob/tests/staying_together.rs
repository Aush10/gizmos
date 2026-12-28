// What happens to snapped tools when windows move, resize, minimize or close.

mod pretend;
use hobnob::desktop::WindowId;
use hobnob::geometry::rect::Rect;
use hobnob::hobnob::{Event, Hobnob};
use pretend::*;

/// Chrome with Gizmo on its right, and Thingamabob on Gizmo's right.
fn chain() -> Hobnob<PretendDesktop> {
    let mut hobnob = desk();
    change(&mut hobnob, CHROME, Rect::at(100, 100, 800, 600));
    drag(&mut hobnob, GIZMO, 910, 110);
    drag(&mut hobnob, THINGAMABOB, 1210, 110);
    assert_eq!((rect(&hobnob, GIZMO).left, rect(&hobnob, THINGAMABOB).left), (900, 1200));
    hobnob
}

fn minimize(hobnob: &mut Hobnob<PretendDesktop>, id: WindowId) {
    hobnob.desktop.looks.get_mut(&id).unwrap().minimized = true;
    hobnob.hear(Event::Minimized(id));
}

fn restore(hobnob: &mut Hobnob<PretendDesktop>, id: WindowId) {
    hobnob.desktop.looks.get_mut(&id).unwrap().minimized = false;
    hobnob.hear(Event::Restored(id));
}

fn is_minimized(hobnob: &Hobnob<PretendDesktop>, id: WindowId) -> bool {
    hobnob.desktop.looks[&id].minimized
}

#[test]
fn everything_follows_a_dragged_window() {
    let mut hobnob = chain();
    hold(&mut hobnob, CHROME, 50, 150);
    assert_eq!(rect(&hobnob, GIZMO), Rect::at(850, 150, 300, 200));
    assert_eq!(rect(&hobnob, THINGAMABOB), Rect::at(1150, 150, 400, 250));
}

#[test]
fn follows_a_window_moved_by_a_program() {
    let mut hobnob = chain();
    change(&mut hobnob, CHROME, Rect::at(0, 0, 700, 600));
    assert_eq!(rect(&hobnob, GIZMO), Rect::at(700, 0, 300, 200));
}

#[test]
fn stays_against_an_edge_that_moves() {
    let mut hobnob = chain();
    resize(&mut hobnob, CHROME, Rect::at(100, 100, 600, 600));
    assert_eq!((rect(&hobnob, GIZMO).left, rect(&hobnob, THINGAMABOB).left), (700, 1000));
}

#[test]
fn dragging_a_tool_away_lets_go_and_takes_its_own_tools() {
    let mut hobnob = chain();
    drag(&mut hobnob, GIZMO, 1000, 760);
    assert!(hobnob.links().of(GIZMO).is_none());
    assert_eq!(rect(&hobnob, THINGAMABOB).left, 1300);
    change(&mut hobnob, CHROME, Rect::at(0, 0, 800, 600));
    assert_eq!(rect(&hobnob, GIZMO), Rect::at(1000, 760, 300, 200));
}

#[test]
fn a_click_on_the_title_bar_does_not_let_go() {
    let mut hobnob = chain();
    drag(&mut hobnob, GIZMO, 902, 101);
    assert_eq!(rect(&hobnob, GIZMO), Rect::at(900, 100, 300, 200));
    assert!(hobnob.links().of(GIZMO).is_some());
}

#[test]
fn a_tool_can_be_resized_while_snapped() {
    let mut hobnob = chain();
    resize(&mut hobnob, GIZMO, Rect::at(900, 150, 400, 150));
    assert_eq!(rect(&hobnob, GIZMO), Rect::at(900, 150, 400, 150));
    assert_eq!(rect(&hobnob, THINGAMABOB).left, 1300);
    change(&mut hobnob, CHROME, Rect::at(0, 0, 800, 600));
    assert_eq!(rect(&hobnob, GIZMO), Rect::at(800, 50, 400, 150));
}

#[test]
fn minimizes_and_comes_back_together() {
    let mut hobnob = chain();
    minimize(&mut hobnob, CHROME);
    assert!(is_minimized(&hobnob, GIZMO) && is_minimized(&hobnob, THINGAMABOB));
    // Windows also reports the ones the Hobnob minimized.
    hobnob.hear(Event::Minimized(GIZMO));
    hobnob.hear(Event::Settled);
    restore(&mut hobnob, CHROME);
    assert!(!is_minimized(&hobnob, GIZMO) && !is_minimized(&hobnob, THINGAMABOB));
    assert_eq!(hobnob.links().all().len(), 2);
}

#[test]
fn a_tool_minimized_by_hand_stays_minimized() {
    let mut hobnob = chain();
    minimize(&mut hobnob, THINGAMABOB);
    assert!(!is_minimized(&hobnob, GIZMO));
    minimize(&mut hobnob, CHROME);
    restore(&mut hobnob, CHROME);
    assert!(!is_minimized(&hobnob, GIZMO) && is_minimized(&hobnob, THINGAMABOB));
}

#[test]
fn closing_a_minimized_window_gives_its_tools_back() {
    let mut hobnob = chain();
    minimize(&mut hobnob, CHROME);
    hobnob.desktop.looks.remove(&CHROME);
    hobnob.hear(Event::Closed(CHROME));
    assert!(!is_minimized(&hobnob, GIZMO));
    assert!(hobnob.links().of(GIZMO).is_none());
}

#[test]
fn waits_while_its_window_is_maximized() {
    let mut hobnob = chain();
    let before = rect(&hobnob, CHROME);
    hobnob.desktop.looks.get_mut(&CHROME).unwrap().maximized = true;
    change(&mut hobnob, CHROME, Rect::at(0, 0, 1920, 1040));
    hobnob.hear(Event::Settled);
    assert_eq!(rect(&hobnob, GIZMO).left, 900);
    hobnob.desktop.looks.get_mut(&CHROME).unwrap().maximized = false;
    change(&mut hobnob, CHROME, before);
    hobnob.hear(Event::Settled);
    assert!(hobnob.links().of(GIZMO).is_some());
}

#[test]
fn moving_a_tool_with_the_keyboard_lets_go() {
    let mut hobnob = chain();
    change(&mut hobnob, GIZMO, Rect::at(0, 0, 960, 1040));
    hobnob.hear(Event::Settled);
    assert!(hobnob.links().of(GIZMO).is_none());
}

#[test]
fn gives_up_on_a_window_that_will_not_move() {
    let mut hobnob = chain();
    hobnob.desktop.stubborn.push(GIZMO);
    change(&mut hobnob, CHROME, Rect::at(0, 0, 800, 600));
    for _ in 0..3 {
        hobnob.hear(Event::Settled);
        assert!(hobnob.links().of(GIZMO).is_some());
    }
    hobnob.hear(Event::Settled);
    assert!(hobnob.links().of(GIZMO).is_none());
}

#[test]
fn comes_to_the_front_together() {
    let mut hobnob = chain();
    hobnob.desktop.brought.clear();
    hobnob.hear(Event::CameToFront(GIZMO));
    assert_eq!(hobnob.desktop.brought, vec![(GIZMO, vec![CHROME, THINGAMABOB])]);
    hobnob.desktop.brought.clear();
    hobnob.hear(Event::CameToFront(WORD));
    assert!(hobnob.desktop.brought.is_empty());
}

#[test]
fn pausing_lets_go_and_nothing_snaps() {
    let mut hobnob = chain();
    minimize(&mut hobnob, CHROME);
    hobnob.set_paused(true);
    assert!(!is_minimized(&hobnob, GIZMO), "nothing is left stuck in the taskbar");
    restore(&mut hobnob, CHROME);
    drag(&mut hobnob, GIZMO, 910, 300);
    assert!(hobnob.links().all().is_empty());
    hobnob.set_paused(false);
    drag(&mut hobnob, GIZMO, 915, 320);
    assert_eq!(hobnob.links().all().len(), 1);
}
