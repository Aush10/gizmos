// Release builds open no console window.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#[cfg(windows)]
fn main() {
    if let Err(problem) = hobnob::win32::app::run() {
        hobnob::win32::say::say(&format!("The Hobnob couldn't start: {problem}"));
    }
}

#[cfg(not(windows))]
fn main() {
    eprintln!("The Hobnob only runs on Windows.");
}
