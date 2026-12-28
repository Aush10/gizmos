# A tiny test runner: each check is a name and a block that throws when something is wrong.
$script:failed = 0
$script:passed = 0

function Check([string]$name, [scriptblock]$body) {
    try {
        & $body 6>$null
        $script:passed++
        Write-Host "  ok    $name"
    }
    catch {
        $script:failed++
        Write-Host "  FAIL  $name`n        $($_.Exception.Message)" -ForegroundColor Red
    }
}

function Same($actual, $expected) {
    $a = $actual -join "`n"
    $e = $expected -join "`n"
    if ($a -cne $e) { throw "expected <$e> but got <$a>" }
}

function Fails([scriptblock]$body, [string]$messagePart) {
    try { & $body | Out-Null } catch {
        if ("$_" -notlike "*$messagePart*") { throw "expected an error with <$messagePart> but got <$_>" }
        return
    }
    throw "expected an error with <$messagePart> but nothing failed"
}
