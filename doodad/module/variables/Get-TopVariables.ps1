# The "$name = value" lines at the top of a blob, stopping at the first line that does something else.
function Get-TopVariables([string]$Text) {
    foreach ($line in (Read-Blob $Text).Tree.EndBlock.Statements) {
        if ($line -isnot [System.Management.Automation.Language.AssignmentStatementAst]) { return }
        $left = $line.Left
        $typed = $left -is [System.Management.Automation.Language.ConvertExpressionAst]
        if ($typed) { $left = $left.Child }
        if ($left -isnot [System.Management.Automation.Language.VariableExpressionAst]) { return }
        if ($line.Operator -ne 'Equals') { return }
        [pscustomobject]@{ Name = $left.VariablePath.UserPath; Value = $line.Right.Extent.Text; Extent = $line.Right.Extent }
    }
}
