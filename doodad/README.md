# Doodad

Save a chunk of shell commands under a name, then bring it back at the PowerShell prompt to read, change or run.
Works on its own; it doesn't need Gizmo or any other tool here. Version 0.1 is the command. A window for
building commands comes next.

## Install (Windows)

1. Get [PowerShell 7](https://aka.ms/powershell) if you don't have it. The older blue "Windows PowerShell" won't work.
2. Unzip Doodad and double-click **Install Doodad**. Windows may warn about a downloaded file: *More info → Run anyway*.
3. Open a **new** PowerShell 7 window and type `doodad`.

To update, install the new version over the old one. To remove it, run `uninstall-doodad.ps1`. Your blobs are kept.

## Use it

| Type | What happens |
|---|---|
| `doodad M ports` | Opens Notepad to write a blob called *ports*. Save there, then press Enter in PowerShell |
| `doodad M ports { Get-NetTCPConnection }` | Saves what is in the brackets, no Notepad |
| `doodad << ports` | Puts the blob on your prompt to read, edit or copy. **Enter** runs it, **Esc** clears it |
| `doodad >> ports` | Runs it right here, in your current folder |
| `doodad VV ports` | Lists its variables and their values |
| `doodad AV ports port=80` | Changes a variable until this window closes. Add `-Keep` to save the change |
| `doodad AV ports port` | The same, using your shell's own `$port` |
| `doodad list` | Shows every blob |
| `doodad remove ports` | Deletes one, after asking |

Capitals don't matter. Add `-Temporary` to `doodad M` for a blob that disappears when the PC restarts. (Windows'
*Shut down* doesn't always count as a restart. *Restart* always does.)

**Variables** are the `$name = value` lines at the very top of a blob:

```powershell
$port = 8080
$folder = 'C:\Temp'
Get-ChildItem $folder
```

Put quotes around values with spaces: `doodad AV ports 'folder=C:\My Files'`.

**The limit.** A blob holds up to 3,000 characters. Past that, Doodad offers to save it as a full program, a
`.ps1` file of its own.

## Good to know

- `>>` really runs the blob. There is no test run yet, so use `<<` first if you aren't sure what is in it.
- The arrows work when typed at the prompt. **Inside a script file** PowerShell reads `>>` as "add to a file", so use
  `doodad run ports` and `doodad show ports` there. `doodad run` shows its output when it finishes.
- Everything is saved as ordinary files in `Documents\Doodad`. Don't store passwords in a blob.

## For developers

`module/` is the PowerShell module, one small file per job. `module/prompt/` catches the Enter key through PSReadLine.
`pwsh tests/run-tests.ps1` runs the logic tests. `tests/prompt_test.py` installs Doodad and types into a real
terminal; run it only on a throwaway machine or with `HOME` set to an empty folder.
