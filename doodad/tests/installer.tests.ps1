. $PSScriptRoot/../installer/profile-line.ps1
$ProfilePath = Join-Path ([IO.Path]::GetTempPath()) "doodad-profile-$PID.ps1"
function Bytes { [Convert]::ToHexString([IO.File]::ReadAllBytes($ProfilePath)) }
foreach ($case in @(
        @{ Name = 'an old Windows profile'; Bytes = [byte[]](0x23, 0xE9, 0x0D, 0x0A) }
        @{ Name = 'a UTF-16 profile'; Bytes = [byte[]](0xFF, 0xFE) + [Text.Encoding]::Unicode.GetBytes("# é`r`n") }
        @{ Name = 'an empty profile'; Bytes = [byte[]]@() })) {
    Check "adding then removing the line leaves $($case.Name) byte for byte the same" {
        [IO.File]::WriteAllBytes($ProfilePath, $case.Bytes); $before = Bytes
        Add-ProfileLine
        Same @(Get-Content $ProfilePath | Where-Object { $_ -like '*# added by Doodad' }).Count 1
        Remove-ProfileLine; Same (Bytes) $before
    }
}
Remove-Item $ProfilePath -ErrorAction Ignore
