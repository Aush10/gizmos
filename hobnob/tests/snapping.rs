// When a dragged tool snaps, and where it lands.

mod pretend;
use hobnob::geometry::rect::Rect;
use hobnob::hobnob::Event;
use pretend::*;

#[test]
fn snaps_to_each_side() {
    // Chrome runs from 400 to 1200 across and 100 to 700 down. Gizmo is 300 by 200.
    for (dropped, lands) in
        [((1212, 300), (1200, 300)), ((88, 300), (100, 300)), ((600, 690), (600, 700)), ((1190, 300), (1200, 300))]
    {
        let mut hobnob = desk();
        drag(&mut hobnob, GIZMO, dropped.0, dropped.1);
        assert_eq!(rect(&hobnob, GIZMO), Rect::at(lands.0, lands.1, 300, 200));
        assert_eq!(hobnob.links().of(GIZMO).unwrap().anchor, CHROME);
    }
}

#[test]
fn snaps_above_when_there_is_room() {
    let mut hobnob = desk();
    change(&mut hobnob, CHROME, Rect::at(400, 400, 800, 600));
    drag(&mut hobnob, GIZMO, 600, 190);
    assert_eq!(rect(&hobnob, GIZMO), Rect::at(600, 200, 300, 200));
}

#[test]
fn lines_up_with_a_nearby_corner() {
    let mut hobnob = desk();
    drag(&mut hobnob, GIZMO, 1210, 115);
    assert_eq!(rect(&hobnob, GIZMO).top, 100);
    drag(&mut hobnob, GIZMO, 1210, 490);
    assert_eq!(rect(&hobnob, GIZMO).bottom, 700);
}

#[test]
fn stays_put_when_too_far_away() {
    let mut hobnob = desk();
    drag(&mut hobnob, GIZMO, 1230, 300);
    assert_eq!(rect(&hobnob, GIZMO), Rect::at(1230, 300, 300, 200));
    assert!(hobnob.links().all().is_empty());
}

#[test]
fn reaches_further_on_a_scaled_screen() {
    let mut hobnob = desk();
    hobnob.desktop.looks.get_mut(&GIZMO).unwrap().scale = 1.5;
    drag(&mut hobnob, GIZMO, 1230, 300);
    assert_eq!(rect(&hobnob, GIZMO).left, 1200);
}

#[test]
fn shows_the_landing_spot_while_held() {
    let mut hobnob = desk();
    hold(&mut hobnob, GIZMO, 1210, 300);
    assert_eq!(hobnob.desktop.outline, Some(Rect::at(1200, 300, 300, 200)));
    change(&mut hobnob, GIZMO, Rect::at(1500, 300, 300, 200));
    assert_eq!(hobnob.desktop.outline, None);
    change(&mut hobnob, GIZMO, Rect::at(1210, 300, 300, 200));
    hobnob.hear(Event::DragEnded(GIZMO));
    assert_eq!(hobnob.desktop.outline, None);
}

#[test]
fn ordinary_windows_never_snap() {
    let mut hobnob = desk();
    add(&mut hobnob.desktop, WORD, Rect::at(0, 0, 300, 300));
    drag(&mut hobnob, WORD, 1210, 300);
    assert_eq!(rect(&hobnob, WORD).left, 1210);
    assert!(hobnob.links().all().is_empty());
}

#[test]
fn ignores_an_edge_hidden_behind_another_window() {
    let mut hobnob = desk();
    add(&mut hobnob.desktop, WORD, Rect::at(1000, 0, 700, 900));
    drag(&mut hobnob, GIZMO, 1210, 300);
    assert!(!hobnob.links().all().is_empty(), "Word is behind Chrome, so the edge is in view");

    let mut hobnob = desk();
    add(&mut hobnob.desktop, WORD, Rect::at(1000, 0, 700, 900));
    hobnob.desktop.order = vec![GIZMO, THINGAMABOB, WORD, CHROME];
    drag(&mut hobnob, GIZMO, 1210, 300);
    assert!(hobnob.links().all().is_empty());
}

#[test]
fn ignores_a_maximized_window_and_what_it_covers() {
    let mut hobnob = desk();
    add(&mut hobnob.desktop, WORD, Rect::at(0, 0, 1920, 1040));
    hobnob.desktop.looks.get_mut(&WORD).unwrap().maximized = true;
    hobnob.desktop.order = vec![GIZMO, THINGAMABOB, WORD, CHROME];
    drag(&mut hobnob, GIZMO, 1210, 300);
    assert!(hobnob.links().all().is_empty());
}

#[test]
fn will_not_land_off_the_screen() {
    let mut hobnob = desk();
    change(&mut hobnob, CHROME, Rect::at(1000, 100, 900, 600));
    drag(&mut hobnob, GIZMO, 1890, 300);
    assert!(hobnob.links().all().is_empty());
}

#[test]
fn will_not_land_on_another_snapped_tool() {
    let mut hobnob = desk();
    drag(&mut hobnob, GIZMO, 1210, 300);
    drag(&mut hobnob, THINGAMABOB, 1215, 320);
    assert!(hobnob.links().of(THINGAMABOB).is_none());
    drag(&mut hobnob, THINGAMABOB, 1510, 310);
    assert_eq!(hobnob.links().of(THINGAMABOB).unwrap().anchor, GIZMO);
}

#[test]
fn snaps_when_the_window_only_jumps_after_the_drag() {
    // How Windows does it with "Show window contents while dragging" off.
    let mut hobnob = desk();
    hobnob.hear(Event::DragStarted(GIZMO));
    hobnob.hear(Event::DragEnded(GIZMO));
    change(&mut hobnob, GIZMO, Rect::at(1210, 300, 300, 200));
    assert_eq!(rect(&hobnob, GIZMO).left, 1200);
    assert!(hobnob.links().of(GIZMO).is_some());
}

#[test]
fn a_click_long_before_a_move_is_not_a_drag() {
    let mut hobnob = desk();
    hobnob.hear(Event::DragStarted(GIZMO));
    hobnob.hear(Event::DragEnded(GIZMO));
    hobnob.hear(Event::Settled);
    change(&mut hobnob, GIZMO, Rect::at(1210, 300, 300, 200));
    assert_eq!(rect(&hobnob, GIZMO).left, 1210);
}
