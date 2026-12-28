# Looks up a variable in the shell the person is typing in, including $env: ones.
function Get-LocalValue([string]$Name, $Shell) {
    if ($Name -like 'env:*') { return [Environment]::GetEnvironmentVariable($Name.Substring(4)) }
    $Shell.PSVariable.GetValue($Name)
}
