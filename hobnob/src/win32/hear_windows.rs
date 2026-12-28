// Asks Windows to report what other windows do, and turns the reports into events.
// Moves are only reported for programs with a window that is snapped or being dragged, so an idle Hobnob does nothing.

use crate::desktop::WindowId;
use crate::hobnob::Event;
use std::cell::{Cell, RefCell};
use std::collections::{HashMap, HashSet, VecDeque};
use windows::Win32::Foundation::{HWND, LPARAM, WPARAM};
use windows::Win32::UI::Accessibility::{SetWinEventHook, UnhookWinEvent, HWINEVENTHOOK};
use windows::Win32::UI::WindowsAndMessaging::*;

/// Sent to the Hobnob's own window when there are events to pick up.
pub const HEARD: u32 = WM_APP + 1;

const ALL_PROGRAMS: u32 = 0;

thread_local! {
    static WAITING: RefCell<VecDeque<Event>> = const { RefCell::new(VecDeque::new()) };
    static OWNER: Cell<HWND> = const { Cell::new(HWND(std::ptr::null_mut())) };
}

pub fn next() -> Option<Event> {
    WAITING.with(|w| w.borrow_mut().pop_front())
}

pub struct Ears {
    always: Vec<HWINEVENTHOOK>,
    by_program: HashMap<u32, [HWINEVENTHOOK; 2]>,
}

impl Ears {
    pub fn open(owner: HWND) -> Ears {
        OWNER.with(|o| o.set(owner));
        let always = vec![
            listen(EVENT_SYSTEM_FOREGROUND, EVENT_SYSTEM_FOREGROUND, ALL_PROGRAMS),
            listen(EVENT_SYSTEM_MOVESIZESTART, EVENT_SYSTEM_MOVESIZEEND, ALL_PROGRAMS),
            listen(EVENT_SYSTEM_MINIMIZESTART, EVENT_SYSTEM_MINIMIZEEND, ALL_PROGRAMS),
        ];
        Ears { always, by_program: HashMap::new() }
    }

    /// Hears moves, closing and reappearing for the programs these windows belong to, and no others.
    pub fn listen_to(&mut self, windows: &[WindowId]) {
        let wanted: HashSet<u32> = windows.iter().map(|w| program_number(*w)).filter(|p| *p != ALL_PROGRAMS).collect();
        self.by_program.retain(|program, hooks| {
            let keep = wanted.contains(program);
            if !keep {
                hooks.iter().for_each(|h| stop(*h));
            }
            keep
        });
        for program in wanted {
            self.by_program.entry(program).or_insert_with(|| {
                [
                    listen(EVENT_OBJECT_DESTROY, EVENT_OBJECT_SHOW, program),
                    listen(EVENT_OBJECT_LOCATIONCHANGE, EVENT_OBJECT_LOCATIONCHANGE, program),
                ]
            });
        }
    }
}

impl Drop for Ears {
    fn drop(&mut self) {
        self.always.iter().chain(self.by_program.values().flatten()).for_each(|h| stop(*h));
    }
}

fn program_number(window: WindowId) -> u32 {
    let mut program = 0;
    unsafe { GetWindowThreadProcessId(HWND(window as _), Some(&mut program)) };
    program
}

fn listen(from: u32, to: u32, program: u32) -> HWINEVENTHOOK {
    unsafe {
        SetWinEventHook(from, to, None, Some(on_report), program, 0, WINEVENT_OUTOFCONTEXT | WINEVENT_SKIPOWNPROCESS)
    }
}

fn stop(hook: HWINEVENTHOOK) {
    let _ = unsafe { UnhookWinEvent(hook) };
}

unsafe extern "system" fn on_report(
    _: HWINEVENTHOOK,
    kind: u32,
    window: HWND,
    object: i32,
    child: i32,
    _: u32,
    _: u32,
) {
    // Reports also come for carets, buttons and the mouse pointer.
    if object != OBJID_WINDOW.0 || child != 0 || window.is_invalid() {
        return;
    }
    let id = window.0 as WindowId;
    let event = match kind {
        EVENT_SYSTEM_FOREGROUND => Event::CameToFront(id),
        EVENT_SYSTEM_MOVESIZESTART => Event::DragStarted(id),
        EVENT_SYSTEM_MOVESIZEEND => Event::DragEnded(id),
        EVENT_SYSTEM_MINIMIZESTART => Event::Minimized(id),
        EVENT_SYSTEM_MINIMIZEEND => Event::Restored(id),
        EVENT_OBJECT_DESTROY => Event::Closed(id),
        EVENT_OBJECT_SHOW => Event::Shown(id),
        EVENT_OBJECT_LOCATIONCHANGE => Event::Moved(id),
        _ => return,
    };
    WAITING.with(|w| {
        let mut waiting = w.borrow_mut();
        // A fast drag reports many moves, and only where it is now matters.
        if waiting.back() != Some(&event) {
            waiting.push_back(event);
        }
    });
    let _ = PostMessageW(Some(OWNER.with(|o| o.get())), HEARD, WPARAM(0), LPARAM(0));
}
