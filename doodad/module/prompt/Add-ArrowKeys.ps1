# Watches the Enter key for the two arrow lines. PowerShell itself would reject << and
# would read >> as "add to a file", so they have to be caught before it sees them.
function Add-ArrowKeys {
    if (-not (Get-Module PSReadLine)) { return }   # a script, not a person typing
    $now = Get-PSReadLineKeyHandler -Bound | Where-Object Key -eq 'Enter' | Select-Object -First 1
    $script:EnterAction = $now ? $now.Function : 'AcceptLine'
    if ($script:EnterAction -eq 'DoodadEnter') { $script:EnterAction = 'AcceptLine' }
    if (-not [Microsoft.PowerShell.PSConsoleReadLine].GetMethod($script:EnterAction)) {
        Write-Warning "Something else already uses the Enter key, so 'doodad <<' and 'doodad >>' are off. 'doodad show' and 'doodad run' work."
        return
    }
    Set-PSReadLineKeyHandler -Key Enter -BriefDescription DoodadEnter -Description 'Enter, plus doodad << and >>' -ScriptBlock {
        param($key, $arg)
        try {
            $line = $null
            $cursor = 0
            [Microsoft.PowerShell.PSConsoleReadLine]::GetBufferState([ref]$line, [ref]$cursor)
            $new = Convert-ArrowLine $line
            if ($new) {
                [Microsoft.PowerShell.PSConsoleReadLine]::Replace(0, $line.Length, $new.Text)
                if (-not $new.Run) { return }
            }
        }
        catch { Write-Debug "Doodad: $_" }   # never let Doodad break the Enter key
        [Microsoft.PowerShell.PSConsoleReadLine]::($script:EnterAction)($key, $arg)
    }
}
