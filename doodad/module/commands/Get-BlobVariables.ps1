# doodad VV: every variable in a blob, its value, and where the value comes from.
function Get-BlobVariables([string]$Name, $Shell) {
    $text = Get-BlobText $Name
    $changes = $script:WindowChanges[(Get-BlobFile $Name).BaseName]
    foreach ($variable in Get-TopVariables $text) {
        $changed = $changes -and $changes.ContainsKey($variable.Name)
        [pscustomobject]@{ Variable = "`$$($variable.Name)"; Value = $variable.Value; From = $changed ? 'changed in this window' : 'the blob' }
    }
    foreach ($needed in Get-ShellVariables $text) {
        $value = Get-LocalValue $needed $Shell
        $shown = if ($null -eq $value) { '(not set)' } else { try { ConvertTo-CodeValue $value } catch { "($($value.GetType().Name))" } }
        [pscustomobject]@{ Variable = "`$$needed"; Value = $shown; From = 'your shell' }
    }
}
