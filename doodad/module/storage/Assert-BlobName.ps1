# Names become file names, so only safe ones are allowed.
function Assert-BlobName([string]$Name) {
    if (-not $Name) { throw "Which blob? Add its name, or type 'doodad list' to see them." }
    if ($Name -notmatch '^[\p{L}\p{N}_-]{1,60}\z') {
        throw "'$Name' can't be a blob name. Use letters, numbers, - and _, up to 60 of them."
    }
    if ($Name -match '^(con|prn|aux|nul|com\d|lpt\d)$') { throw "Windows keeps the name '$Name' for itself. Pick another." }
}
