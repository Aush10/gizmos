// The Hobnob: snaps the tools of the set beside other windows and keeps them together.
// Everything except `win32/` is plain logic that runs, and is tested, on any computer.

pub mod desktop;
pub mod geometry;
pub mod hobnob;
pub mod snapping;
pub mod tool_names;
#[cfg(windows)]
pub mod win32;
