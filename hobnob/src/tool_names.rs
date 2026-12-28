// Which windows count as tools of the set. Add a new tool here.

/// Tools that are programs of their own.
const PROGRAMS: [&str; 1] = ["gizmo.exe"];

/// Tools that open as a browser window, known by their title. Thingamajig is Thingamabob's old name.
const BROWSER_TITLES: [&str; 2] = ["Thingamabob", "Thingamajig"];
const BROWSERS: [&str; 7] =
    ["chrome.exe", "msedge.exe", "brave.exe", "vivaldi.exe", "opera.exe", "chromium.exe", "arc.exe"];

/// `program` is the file name in lower case. Browsers may add their own name to a title: "Thingamabob - Google Chrome".
pub fn is_tool_window(program: &str, title: &str) -> bool {
    let has_title = |name: &str| title == name || title.strip_prefix(name).is_some_and(|rest| rest.starts_with(" - "));
    PROGRAMS.contains(&program) || (BROWSERS.contains(&program) && BROWSER_TITLES.iter().any(|name| has_title(name)))
}

#[cfg(test)]
mod tests {
    use super::is_tool_window;

    #[test]
    fn knows_the_tools() {
        assert!(is_tool_window("gizmo.exe", "Gizmo"));
        assert!(is_tool_window("chrome.exe", "Thingamabob"));
        assert!(is_tool_window("chrome.exe", "Thingamajig - Google Chrome"));
        assert!(is_tool_window("msedge.exe", "Thingamabob - Personal - Microsoft\u{200b} Edge"));
    }

    #[test]
    fn leaves_other_windows_alone() {
        assert!(!is_tool_window("chrome.exe", "How to use Thingamabob - Google Chrome"));
        assert!(!is_tool_window("chrome.exe", "Thingamabobs for sale - Google Chrome"));
        assert!(!is_tool_window("notepad.exe", "Thingamabob - Notepad"));
        assert!(!is_tool_window("explorer.exe", "Gizmo"));
    }
}
