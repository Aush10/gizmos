# Like Find-BlobFile, but a missing blob is an error that suggests the closest name.
function Get-BlobFile([string]$Name) {
    $file = Find-BlobFile $Name
    if ($file) { return $file }
    $closest = Find-ClosestWord $Name (Get-BlobList).Name
    $hint = $closest ? "Did you mean '$closest'?" : "Type 'doodad list' to see them all."
    throw "There is no blob called '$Name'. $hint"
}
