// The real desktop, as the Hobnob sees and changes it.

use super::look_at::{handle, look_at, outer_edges};
use super::outline::Outline;
use super::{neighbors, screens, which_tool};
use crate::desktop::{Desktop, Look, Neighbor, WindowId};
use crate::geometry::rect::Rect;
use windows::core::Result;
use windows::Win32::Foundation::HWND;
use windows::Win32::UI::WindowsAndMessaging::*;

pub const STILL_TIMER: usize = 1;
const STILL_AFTER_MS: u32 = 300;

pub struct RealDesktop {
    owner: HWND,
    outline: Outline,
}

impl RealDesktop {
    pub fn new(owner: HWND) -> Result<RealDesktop> {
        Ok(RealDesktop { owner, outline: Outline::new()? })
    }
}

impl Desktop for RealDesktop {
    fn look(&self, id: WindowId) -> Option<Look> {
        look_at(id)
    }

    fn is_tool(&self, id: WindowId) -> bool {
        which_tool::is_tool(id)
    }

    fn neighbors(&self, moving: WindowId) -> Vec<Neighbor> {
        neighbors::neighbors(moving)
    }

    fn screens(&self) -> Vec<Rect> {
        screens::screens()
    }

    fn place(&mut self, id: WindowId, to: Rect) {
        let window = handle(id);
        let (Some(look), Some(outer)) = (look_at(id), outer_edges(window)) else { return };
        let left = to.left - (look.rect.left - outer.left);
        let top = to.top - (look.rect.top - outer.top);
        // "Async" so that a tool that is busy or stuck can't hold the Hobnob up.
        let how = SWP_NOSIZE | SWP_NOZORDER | SWP_NOOWNERZORDER | SWP_NOACTIVATE | SWP_ASYNCWINDOWPOS;
        let _ = unsafe { SetWindowPos(window, None, left, top, 0, 0, how) };
    }

    fn outline(&mut self, at: Option<Rect>) {
        self.outline.show(at);
    }

    fn minimize(&mut self, id: WindowId) {
        let _ = unsafe { ShowWindowAsync(handle(id), SW_SHOWMINNOACTIVE) };
    }

    fn restore(&mut self, id: WindowId) {
        let _ = unsafe { ShowWindowAsync(handle(id), SW_SHOWNOACTIVATE) };
    }

    fn bring_along(&mut self, front: WindowId, group: &[WindowId]) {
        let Some(front_look) = look_at(front) else { return };
        for id in group {
            // Windows that are always on top are in front already, and would lose that by being moved here.
            if !look_at(*id).is_some_and(|l| l.shown && !l.minimized && !l.on_top) {
                continue;
            }
            // Going behind an always-on-top window would make this one always on top too.
            let behind = if front_look.on_top { HWND_TOP } else { handle(front) };
            let how = SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE | SWP_NOOWNERZORDER | SWP_ASYNCWINDOWPOS;
            let _ = unsafe { SetWindowPos(handle(*id), Some(behind), 0, 0, 0, 0, how) };
        }
    }

    fn tell_me_when_still(&mut self) {
        // Setting the timer again starts its wait over.
        unsafe { SetTimer(Some(self.owner), STILL_TIMER, STILL_AFTER_MS, None) };
    }
}
