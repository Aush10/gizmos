# Swaps one variable's value in a blob's text. A variable the blob takes from the shell gets a new line at the top.
function Set-VariableInText([string]$Text, [string]$Name, [string]$Code) {
    $line = Get-TopVariables $Text | Where-Object Name -eq $Name | Select-Object -First 1
    if ($line) {
        return $Text.Substring(0, $line.Extent.StartOffset) + $Code + $Text.Substring($line.Extent.EndOffset)
    }
    if ($Name -in (Get-ShellVariables $Text)) { return "`$$Name = $Code`n$Text" }
    $Text   # the blob was edited since and no longer uses it
}
