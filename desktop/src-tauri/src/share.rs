// Lets the Thingamabob browser extension read Gizmo's cells: a tiny read-only web address that only this
// computer can reach (127.0.0.1). Nothing listens until sharing is first turned on, and nothing is given
// out while it's off. Websites are refused: the request must carry a header that a web page can't send here.

use std::io::{Read, Write};
use std::net::{Ipv4Addr, TcpListener, TcpStream};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};
use tauri::State;

/// Tried in order, in case another program has one (thingamabob/src/gizmo/fetchCells.ts asks the same ones).
const PORTS: [u16; 3] = [47615, 47616, 47617];
const LONGEST_REQUEST: usize = 16 * 1024;
const PATIENCE: Duration = Duration::from_secs(2);

type Cells = Arc<Mutex<Option<String>>>;

#[derive(Default)]
pub struct Shared {
    cells: Cells,
    listening: Mutex<bool>,
}

/// Shares these cells (JSON from the app), replacing the last ones.
#[tauri::command]
pub fn share_cells(shared: State<Shared>, cells: String) -> Result<(), String> {
    let mut listening = shared.listening.lock().map_err(|e| e.to_string())?;
    if !*listening {
        start_listening(shared.cells.clone())?;
        *listening = true;
    }
    *shared.cells.lock().map_err(|e| e.to_string())? = Some(cells);
    Ok(())
}

#[tauri::command]
pub fn stop_sharing(shared: State<Shared>) -> Result<(), String> {
    *shared.cells.lock().map_err(|e| e.to_string())? = None;
    Ok(())
}

fn start_listening(cells: Cells) -> Result<(), String> {
    let listener = PORTS
        .iter()
        .find_map(|p| TcpListener::bind((Ipv4Addr::LOCALHOST, *p)).ok())
        .ok_or("Can't share cells: other programs are using all of Gizmo's ports")?;
    std::thread::spawn(move || {
        for stream in listener.incoming().flatten() {
            let cells = cells.clone();
            std::thread::spawn(move || answer(stream, &cells));
        }
    });
    Ok(())
}

fn answer(mut stream: TcpStream, cells: &Cells) {
    let _ = stream.set_write_timeout(Some(PATIENCE));
    let (status, body) = match read_request(&mut stream) {
        Some(request) if is_allowed(&request) => match cells.lock().ok().and_then(|c| c.clone()) {
            Some(json) => ("200 OK", json),
            None => ("404 Not Found", String::new()),
        },
        _ => ("403 Forbidden", String::new()),
    };
    let _ = write!(
        stream,
        "HTTP/1.1 {status}\r\nContent-Type: application/json; charset=utf-8\r\nContent-Length: {}\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n{body}",
        body.len()
    );
}

/// Reads up to the blank line that ends the headers. Gives up on slow or oversized requests.
fn read_request(stream: &mut TcpStream) -> Option<String> {
    let started = Instant::now();
    let mut bytes = Vec::new();
    let mut chunk = [0u8; 1024];
    while !bytes.windows(4).any(|w| w == b"\r\n\r\n") {
        let left = PATIENCE.checked_sub(started.elapsed()).filter(|d| !d.is_zero())?;
        stream.set_read_timeout(Some(left)).ok()?;
        let n = stream.read(&mut chunk).ok()?;
        if n == 0 || bytes.len() + n > LONGEST_REQUEST {
            return None;
        }
        bytes.extend_from_slice(&chunk[..n]);
    }
    String::from_utf8(bytes).ok()
}

/// Only "GET /cells" from the extension. The Host check stops a website that points its own name at this computer.
fn is_allowed(request: &str) -> bool {
    let mut lines = request.split("\r\n");
    if lines.next() != Some("GET /cells HTTP/1.1") {
        return false;
    }
    let headers: Vec<(String, &str)> = lines
        .filter_map(|l| l.split_once(':'))
        .map(|(name, value)| (name.trim().to_ascii_lowercase(), value.trim()))
        .collect();
    let header = |name: &str| headers.iter().find(|(n, _)| n == name).map(|(_, v)| *v);
    let host_ok = header("host").is_some_and(|h| PORTS.iter().any(|p| h == format!("127.0.0.1:{p}")));
    let origin_ok = header("origin").is_none_or(|o| o.starts_with("chrome-extension://"));
    // The header keeps Thingamabob's first name, so older copies of either program still work together.
    host_ok && origin_ok && header("x-thingamajig") == Some("1")
}

#[cfg(test)]
mod tests {
    use super::is_allowed;

    fn request(first: &str, headers: &str) -> String {
        format!("{first}\r\n{headers}\r\n\r\n")
    }

    #[test]
    fn answers_the_extension() {
        assert!(is_allowed(&request("GET /cells HTTP/1.1", "Host: 127.0.0.1:47615\r\nX-Thingamajig: 1")));
        assert!(is_allowed(&request(
            "GET /cells HTTP/1.1",
            "host: 127.0.0.1:47616\r\nOrigin: chrome-extension://abc\r\nx-thingamajig: 1"
        )));
    }

    #[test]
    fn refuses_websites_and_anything_else() {
        let get = "GET /cells HTTP/1.1";
        assert!(!is_allowed(&request(get, "Host: 127.0.0.1:47615")));
        assert!(!is_allowed(&request(get, "Host: evil.example:47615\r\nX-Thingamajig: 1")));
        assert!(!is_allowed(&request(get, "Host: 127.0.0.1:47615\r\nOrigin: https://evil.example\r\nX-Thingamajig: 1")));
        assert!(!is_allowed(&request("OPTIONS /cells HTTP/1.1", "Host: 127.0.0.1:47615\r\nX-Thingamajig: 1")));
        assert!(!is_allowed(&request("GET / HTTP/1.1", "Host: 127.0.0.1:47615\r\nX-Thingamajig: 1")));
    }
}
