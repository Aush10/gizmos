// Workspace files on disk: everything lives in Documents/Gizmo, one file per workspace.
// The web app calls these through Tauri commands (see app/src/storage/desktopStorage.ts).

use std::fs;
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

/// The Gizmo folder, created on first use.
fn folder(app: &AppHandle) -> Result<PathBuf, String> {
    let base = app
        .path()
        .document_dir()
        .or_else(|_| app.path().app_data_dir())
        .map_err(|e| e.to_string())?;
    let dir = base.join("Gizmo");
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir)
}

/// Only plain file names inside the folder are allowed (no paths, no "..").
fn safe_name(name: &str) -> Result<&str, String> {
    let bad = name.is_empty() || name.contains(['/', '\\', ':']) || name.starts_with('.');
    if bad { Err(format!("Not a valid file name: {name}")) } else { Ok(name) }
}

#[tauri::command]
pub fn list_files(app: AppHandle) -> Result<Vec<String>, String> {
    let mut out = Vec::new();
    for entry in fs::read_dir(folder(&app)?).map_err(|e| e.to_string())? {
        let entry = entry.map_err(|e| e.to_string())?;
        if entry.path().is_file() {
            if let Some(n) = entry.file_name().to_str() { out.push(n.to_string()); }
        }
    }
    Ok(out)
}

#[tauri::command]
pub fn read_file(app: AppHandle, name: String) -> Result<Option<String>, String> {
    let path = folder(&app)?.join(safe_name(&name)?);
    if !path.exists() { return Ok(None); }
    fs::read_to_string(path).map(Some).map_err(|e| e.to_string())
}

/// Writes to a temporary file first, then swaps it in, so a crash never leaves half a file.
#[tauri::command]
pub fn write_file(app: AppHandle, name: String, text: String) -> Result<(), String> {
    let dir = folder(&app)?;
    let name = safe_name(&name)?;
    let tmp = dir.join(format!(".{name}.tmp"));
    fs::write(&tmp, text).map_err(|e| e.to_string())?;
    fs::rename(&tmp, dir.join(name)).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn remove_file(app: AppHandle, name: String) -> Result<(), String> {
    let path = folder(&app)?.join(safe_name(&name)?);
    if path.exists() { fs::remove_file(path).map_err(|e| e.to_string())?; }
    Ok(())
}

/// Where the files are, so the app can show it to the user.
#[tauri::command]
pub fn files_folder(app: AppHandle) -> Result<String, String> {
    Ok(folder(&app)?.to_string_lossy().to_string())
}
