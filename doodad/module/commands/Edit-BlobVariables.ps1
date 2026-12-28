# doodad AV: changes values for this window, or in the saved blob with -Keep.
function Edit-BlobVariables([string]$Name, [object[]]$Words, $Shell, [switch]$Keep) {
    $file = Get-BlobFile $Name
    $text = Get-BlobText $Name
    if (-not $Words) { throw "Say what to change, like: doodad AV $Name port=8080. 'doodad VV $Name' lists the variables." }
    $top = @(Get-TopVariables $text)
    $names = @($top.Name) + @(Get-ShellVariables $text) | Where-Object { $_ }

    # Work everything out before changing anything, so a mistake changes nothing.
    $new = [ordered]@{}
    foreach ($item in @(Read-Assignments $Words)) {
        $variable = $names | Where-Object { $_ -eq $item.Name } | Select-Object -First 1
        if (-not $variable) {
            $closest = Find-ClosestWord $item.Name $names
            $hint = $closest ? "Did you mean `$$closest`?" : "'doodad VV $Name' lists its variables."
            throw "$($file.BaseName) has no `$$($item.Name). $hint"
        }
        if ($item.FromShell) {
            $value = Get-LocalValue $variable $Shell
            if ($null -eq $value) { throw "Doodad looked for a local value, but your shell has no `$$variable. To type one: doodad AV $Name $variable=value" }
            $new[$variable] = ConvertTo-CodeValue $value
        }
        else {
            $old = ($top | Where-Object Name -eq $variable | Select-Object -First 1).Value
            $new[$variable] = ConvertFrom-TypedValue $item.Typed $old
        }
    }

    if ($Keep) {
        $saved = Format-BlobText ([IO.File]::ReadAllText($file.FullName))
        foreach ($variable in $new.Keys) { $saved = Set-VariableInText $saved $variable $new[$variable] }
        if ($saved.Length -gt $script:MaxBlobLength) { throw "That would make $($file.BaseName) longer than $script:MaxBlobLength characters, so nothing was saved." }
        Save-BlobFile $file.FullName $saved
    }
    if (-not $script:WindowChanges[$file.BaseName]) { $script:WindowChanges[$file.BaseName] = @{} }
    foreach ($variable in $new.Keys) {
        if ($Keep) { $script:WindowChanges[$file.BaseName].Remove($variable) }
        else { $script:WindowChanges[$file.BaseName][$variable] = $new[$variable] }
        Write-Host "`$$variable is now $($new[$variable]) $($Keep ? '(saved)' : '(until this window closes; add -Keep to save it)')"
    }
}
