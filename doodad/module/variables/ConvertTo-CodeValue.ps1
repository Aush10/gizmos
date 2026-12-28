# Turns a value into the PowerShell text that stands for it. Text is always quoted, so it can never run as code.
function ConvertTo-CodeValue($Value) {
    if ($null -eq $Value) { return '$null' }
    if ($Value -is [bool] -or $Value -is [switch]) { return $Value ? '$true' : '$false' }
    if ($Value -is [int] -or $Value -is [long] -or $Value -is [double] -or $Value -is [decimal]) {
        return $Value.ToString([cultureinfo]::InvariantCulture)
    }
    if ($Value -is [securestring] -or $Value -is [pscredential]) { throw "That is a password, and Doodad won't write it into a file." }
    if ($Value -is [array]) { return '@(' + (($Value | ForEach-Object { ConvertTo-CodeValue $_ }) -join ', ') + ')' }
    if ($Value -is [string] -or $Value -is [Management.Automation.PathInfo] -or $Value -is [IO.FileSystemInfo]) {
        return "'" + [System.Management.Automation.Language.CodeGeneration]::EscapeSingleQuotedStringContent("$Value") + "'"
    }
    throw "Doodad can store text, numbers, true/false and lists, but not a $($Value.GetType().Name)."
}

# Typed values arrive as text. "8080" becomes a number and "True" becomes $true, unless the variable holds text now.
function ConvertFrom-TypedValue([string]$Typed, [string]$OldCode) {
    $holdsText = $OldCode -match '^\s*@?[''"]'
    if (-not $holdsText) {
        if ($Typed -match '^-?(0|[1-9]\d{0,17})(\.\d+)?$') { return $Typed }
        if ($Typed -match '^\$?(true|false)$') { return '$' + $Matches[1].ToLowerInvariant() }
    }
    ConvertTo-CodeValue $Typed
}
