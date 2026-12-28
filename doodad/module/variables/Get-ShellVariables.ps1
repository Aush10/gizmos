# Names a blob uses but never sets, so they have to come from the shell it runs in.
function Get-ShellVariables([string]$Text) {
    $builtIn = '_', 'PSItem', 'args', 'input', 'this', 'true', 'false', 'null', 'matches', 'error', 'foreach', 'switch',
    'LASTEXITCODE', 'PID', 'PWD', 'HOME', 'Host', 'PROFILE', 'PSHOME', 'PSScriptRoot', 'PSCommandPath', 'MyInvocation',
    'PSBoundParameters', 'PSCmdlet', 'PSVersionTable', 'PSStyle', 'PSEdition', 'IsWindows', 'IsLinux', 'IsMacOS',
    'IsCoreCLR', 'ExecutionContext', 'StackTrace', '?', '^', '$', 'OFS', 'ErrorActionPreference', 'ProgressPreference',
    'VerbosePreference', 'WarningPreference', 'InformationPreference', 'DebugPreference', 'WhatIfPreference', 'ConfirmPreference'
    $tree = (Read-Blob $Text).Tree
    $set = $tree.FindAll({ param($part)
            $parent = $part.Parent
            $part -is [System.Management.Automation.Language.VariableExpressionAst] -and (
                ($parent -is [System.Management.Automation.Language.AssignmentStatementAst] -and $parent.Left -eq $part) -or
                ($parent -is [System.Management.Automation.Language.ConvertExpressionAst] -and
                $parent.Parent -is [System.Management.Automation.Language.AssignmentStatementAst] -and $parent.Parent.Left -eq $parent) -or
                ($parent -is [System.Management.Automation.Language.ForEachStatementAst] -and $parent.Variable -eq $part) -or
                $parent -is [System.Management.Automation.Language.ParameterAst])
        }, $true) | ForEach-Object { $_.VariablePath.UserPath }
    $tree.FindAll({ param($part) $part -is [System.Management.Automation.Language.VariableExpressionAst] }, $true) |
        ForEach-Object { $_.VariablePath.UserPath } |
        Where-Object { $_ -notin $builtIn -and $_ -notin $set } |
        Select-Object -Unique
}
