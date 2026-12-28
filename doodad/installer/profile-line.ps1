# The one line Doodad keeps in your PowerShell profile. Everything else in the profile stays byte for byte.
$script:ProfilePath = $PROFILE.CurrentUserAllHosts
$script:Marker = '# added by Doodad'

function Get-DoodadInstallFolder { Join-Path (Split-Path $script:ProfilePath) 'Modules' 'Doodad' }

# Latin1 maps every byte to one character and back, so an old or unusual encoding survives. UTF-16 needs its own.
function Get-ProfileEncoding {
    $bytes = [IO.File]::ReadAllBytes($script:ProfilePath)
    if ($bytes.Count -ge 2 -and $bytes[0] -eq 0xFF -and $bytes[1] -eq 0xFE) { return [Text.UnicodeEncoding]::new($false, $false) }
    if ($bytes.Count -ge 2 -and $bytes[0] -eq 0xFE -and $bytes[1] -eq 0xFF) { return [Text.UnicodeEncoding]::new($true, $false) }
    [Text.Encoding]::Latin1
}

function Read-ProfileText($Encoding) { $Encoding.GetString([IO.File]::ReadAllBytes($script:ProfilePath)) }
function Write-ProfileText([string]$Text, $Encoding) { [IO.File]::WriteAllBytes($script:ProfilePath, $Encoding.GetBytes($Text)) }

# The line finds the folder from $PROFILE itself, so it holds no path and no special characters.
function Add-ProfileLine {
    $line = "`$doodad = Join-Path (Split-Path `$PROFILE.CurrentUserAllHosts) 'Modules' 'Doodad'; if (Test-Path `$doodad) { Import-Module `$doodad }; Remove-Variable doodad $script:Marker"
    if (-not (Test-Path -LiteralPath $script:ProfilePath)) { New-Item -ItemType File -Path $script:ProfilePath -Force | Out-Null }
    $encoding = Get-ProfileEncoding
    $text = Read-ProfileText $encoding
    $gap = if ($text -and -not $text.EndsWith("`n")) { [Environment]::NewLine } else { '' }
    Write-ProfileText ($text + $gap + $line + [Environment]::NewLine) $encoding
}

function Remove-ProfileLine {
    if (-not (Test-Path -LiteralPath $script:ProfilePath)) { return }
    $encoding = Get-ProfileEncoding
    $text = Read-ProfileText $encoding
    $kept = $text -replace "(?m)^[^\n]*$([regex]::Escape($script:Marker))[^\n]*(\n|\z)", ''
    if ($kept -cne $text) { Write-ProfileText $kept $encoding }
}
