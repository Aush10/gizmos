# The one command people type. It only decides which piece does the work.
function doodad {
    [CmdletBinding()]
    param(
        [Parameter(Position = 0)][string]$Command = 'help',
        [Parameter(Position = 1)][string]$Name,
        [Parameter(ValueFromRemainingArguments)]$Rest,
        [switch]$Keep,
        [switch]$Temporary,
        [switch]$Force
    )
    $extra = @($Rest | Where-Object { $null -ne $_ })
    $shell = $PSCmdlet.SessionState
    try {
        Remove-OldTemporaryBlobs
        switch ($Command) {
            'show' { return Get-BlobText $Name }
            'code' { return [scriptblock]::Create((Get-BlobText $Name)) }
            'run' { $code = [scriptblock]::Create((Get-BlobText $Name)) }
            'VV' { return Get-BlobVariables $Name $shell }
            'AV' { return Edit-BlobVariables $Name $extra $shell -Keep:$Keep }
            'M' { return New-Blob $Name $extra -Temporary:$Temporary -Force:$Force }
            'list' { return Get-BlobList }
            'remove' { return Remove-Blob $Name -Force:$Force }
            'help' { return Get-DoodadHelp }
            default { throw "Doodad has no command '$Command'. Type 'doodad help' to see them all." }
        }
    }
    catch {
        $PSCmdlet.ThrowTerminatingError([System.Management.Automation.ErrorRecord]::new(
                [Exception]::new($_.Exception.Message), 'Doodad', 'InvalidOperation', $Name))
    }
    # Outside the try, so a blob's own errors arrive untouched. This runs it as if its lines were typed where
    # doodad was, so its variables stay. Output comes at the end; ". (doodad code name)" shows it as it happens.
    $shell.InvokeCommand.InvokeScript($shell, $code, @())
}
