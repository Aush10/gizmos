// The program a window belongs to.

use super::look_at::handle;
use crate::desktop::WindowId;
use windows::core::PWSTR;
use windows::Win32::Foundation::{CloseHandle, HANDLE};
use windows::Win32::Security::TOKEN_QUERY;
use windows::Win32::System::Threading::*;
use windows::Win32::UI::WindowsAndMessaging::GetWindowThreadProcessId;

pub struct Program(HANDLE);

impl Program {
    pub fn of(window: WindowId) -> Option<Program> {
        let mut number = 0;
        unsafe {
            GetWindowThreadProcessId(handle(window), Some(&mut number));
            OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, number).ok().map(Program)
        }
    }

    /// Its file name in lower case, such as "chrome.exe".
    pub fn file_name(&self) -> Option<String> {
        let mut path = [0u16; 1024];
        let mut length = path.len() as u32;
        unsafe { QueryFullProcessImageNameW(self.0, PROCESS_NAME_WIN32, PWSTR(path.as_mut_ptr()), &mut length) }
            .ok()?;
        let path = String::from_utf16_lossy(&path[..length as usize]);
        path.rsplit('\\').next().map(str::to_lowercase)
    }

    /// False when it runs as administrator and the Hobnob doesn't: Windows then refuses this question.
    pub fn can_be_followed(&self) -> bool {
        let mut token = HANDLE::default();
        let allowed = unsafe { OpenProcessToken(self.0, TOKEN_QUERY, &mut token) }.is_ok();
        if allowed {
            let _ = unsafe { CloseHandle(token) };
        }
        allowed
    }
}

impl Drop for Program {
    fn drop(&mut self) {
        let _ = unsafe { CloseHandle(self.0) };
    }
}
