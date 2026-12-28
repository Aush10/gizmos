// Drags real windows around with the mouse while the Hobnob runs. Windows only, and it takes over the mouse, so it
// only runs when asked for: cargo test --test real_windows -- --ignored --test-threads 1
#![cfg(windows)]

mod real;
use real::*;
use std::path::PathBuf;
use std::process::Command;
use windows::core::w;
use windows::Win32::UI::WindowsAndMessaging::*;

/// The plain window, copied under another program name.
fn pretend_program(name: &str) -> PathBuf {
    let built = PathBuf::from(std::env::var("PLAIN_WINDOW").unwrap_or("target/debug/examples/plain_window.exe".into()));
    let copy = std::env::temp_dir().join(name);
    std::fs::copy(&built, &copy).unwrap_or_else(|e| panic!("no {}: {e}", built.display()));
    copy
}

fn open_window(program: &str, title: &str, place: [i32; 4]) -> Opened {
    open(Command::new(pretend_program(program)).arg(title).args(place.map(|n| n.to_string())))
}

fn open_hobnob() -> Opened {
    let hobnob = open(&mut Command::new(env!("CARGO_BIN_EXE_hobnob")));
    wait_for("the Hobnob", || unsafe { FindWindowW(w!("HobnobOutline"), None) }.ok());
    pause(500);
    hobnob
}

fn outline_shows() -> bool {
    unsafe { FindWindowW(w!("HobnobOutline"), None).is_ok_and(|o| IsWindowVisible(o).as_bool()) }
}

#[test]
#[ignore]
fn gizmo_snaps_follows_and_comes_loose() {
    clear_the_desk();
    show_contents_while_dragging(true);
    let _notes = open_window("notes.exe", "Notes", [60, 60, 420, 360]);
    let _gizmo = open_window("gizmo.exe", "Gizmo", [560, 380, 300, 220]);
    let (notes, gizmo) = (window("Notes"), window("Gizmo"));
    let _hobnob = open_hobnob();

    // Snaps to the right edge, lined up with the top.
    let (n, g) = (edges(notes), edges(gizmo));
    drag(gizmo, n.right + 12 - g.left, n.top + 9 - g.top, || assert!(outline_shows()));
    assert!(!outline_shows());
    let snapped = edges(gizmo);
    assert_eq!((snapped.left, snapped.top), (n.right, n.top));
    assert_eq!((snapped.right - snapped.left, snapped.bottom - snapped.top), (g.right - g.left, g.bottom - g.top));

    // Follows while its window is still being dragged, and after.
    drag(notes, 70, 90, || {
        let (n, g) = (edges(notes), edges(gizmo));
        assert_eq!((g.left, g.top), (n.right, n.top));
    });
    let (n, g) = (edges(notes), edges(gizmo));
    assert_eq!((g.left, g.top), (n.right, n.top));
    assert!(n.left > 100, "Notes should have moved");

    // Minimizes and comes back along with it.
    let _ = unsafe { ShowWindow(notes, SW_MINIMIZE) };
    wait_for("Gizmo to minimize", || is_minimized(gizmo).then_some(()));
    let _ = unsafe { ShowWindow(notes, SW_RESTORE) };
    wait_for("Gizmo to come back", || (!is_minimized(gizmo)).then_some(()));
    pause(1000);
    let (n, g) = (edges(notes), edges(gizmo));
    assert_eq!((g.left, g.top), (n.right, n.top));

    // Comes loose when dragged away, and then stays put.
    drag(gizmo, 60, 130, || assert!(!outline_shows()));
    let loose = edges(gizmo);
    assert!(loose.left > n.right + 40);
    drag(notes, -60, -60, || ());
    assert_eq!(edges(gizmo), loose);
}

#[test]
#[ignore]
fn thingamabob_in_chrome_snaps_and_gizmo_snaps_to_it() {
    let Ok(chrome) = std::env::var("CHROME") else { panic!("set CHROME to chrome.exe") };
    let profile = std::env::temp_dir().join("hobnob-chrome");
    clear_the_desk();
    show_contents_while_dragging(true);
    let _notes = open_window("notes.exe", "Notes", [20, 60, 300, 320]);
    let _thingamabob = open(
        Command::new(chrome)
            .arg("--app=data:text/html,<title>Thingamabob</title>")
            .arg(format!("--user-data-dir={}", profile.display()))
            .args([
                "--no-first-run",
                "--no-default-browser-check",
                "--window-position=380,320",
                "--window-size=300,300",
            ]),
    );
    let _gizmo = open_window("gizmo.exe", "Gizmo", [740, 480, 240, 180]);
    let (notes, thingamabob, gizmo) = (window("Notes"), window("Thingamabob"), window("Gizmo"));
    pause(2000);
    let _hobnob = open_hobnob();

    let (n, t) = (edges(notes), edges(thingamabob));
    drag(thingamabob, n.right + 10 - t.left, n.top + 10 - t.top, || ());
    let t = edges(thingamabob);
    assert_eq!((t.left, t.top), (n.right, n.top));

    let g = edges(gizmo);
    drag(gizmo, t.right + 10 - g.left, t.top + 10 - g.top, || ());
    let g = edges(gizmo);
    assert_eq!((g.left, g.top), (t.right, t.top));

    // Moving the first window takes both along.
    drag(notes, 40, 50, || ());
    let (n, t, g) = (edges(notes), edges(thingamabob), edges(gizmo));
    assert_eq!((t.left, t.top), (n.right, n.top));
    assert_eq!((g.left, g.top), (t.right, t.top));
}

#[test]
#[ignore]
fn snaps_with_window_contents_hidden_while_dragging() {
    clear_the_desk();
    show_contents_while_dragging(false);
    let _notes = open_window("notes.exe", "Notes", [60, 60, 420, 360]);
    let _gizmo = open_window("gizmo.exe", "Gizmo", [560, 380, 300, 220]);
    let (notes, gizmo) = (window("Notes"), window("Gizmo"));
    let _hobnob = open_hobnob();
    let (n, g) = (edges(notes), edges(gizmo));
    drag(gizmo, n.right + 12 - g.left, n.top + 9 - g.top, || ());
    let g = edges(gizmo);
    assert_eq!((g.left, g.top), (n.right, n.top));
    drag(notes, 70, 90, || ());
    let (n, g) = (edges(notes), edges(gizmo));
    assert_eq!((g.left, g.top), (n.right, n.top));
}
