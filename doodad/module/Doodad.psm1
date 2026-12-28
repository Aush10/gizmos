# Loads every piece, then teaches the prompt the << and >> arrows.
foreach ($folder in 'storage', 'variables', 'commands', 'prompt') {
    foreach ($file in Get-ChildItem (Join-Path $PSScriptRoot $folder) -Filter *.ps1) { . $file.FullName }
}
. (Join-Path $PSScriptRoot 'doodad.ps1')

$script:MaxBlobLength = 3000
$script:WindowChanges = @{}   # blob name -> variable name -> new value; forgotten when the window closes

Add-ArrowKeys
