$rewrite = { param($line) & (Get-Module Doodad) { param($l) Convert-ArrowLine $l } $line }
Check 'arrow lines are recognised, with or without spaces and capitals' {
    doodad M ports 'Get-Date' | Out-Null
    foreach ($line in 'doodad << ports', 'Doodad<<PORTS', '  doodad <<  ports ') {
        $r = & $rewrite $line; Same "$($r.Text)|$($r.Run)" 'Get-Date|False'
    }
    $r = & $rewrite 'doodad >> ports'; Same "$($r.Text)|$($r.Run)" '. (doodad code ports)|True'
}
Check 'the rest of a >> line is kept' {
    Same (& $rewrite 'doodad >> ports | Sort-Object').Text '. (doodad code ports) | Sort-Object'
}
Check 'a typed run works like >>' { Same (& $rewrite 'doodad run ports').Text '. (doodad code ports)' }
Check 'an unknown name becomes a normal command that explains itself' {
    $r = & $rewrite 'doodad << prots'; Same "$($r.Text)|$($r.Run)" 'doodad show prots|True'
}
Check 'arrows with no name list your blobs' { Same (& $rewrite 'doodad <<').Text 'doodad list' }
Check 'the words around the arrows work too' {
    Same (& $rewrite 'doodad << <ports>').Text 'Get-Date'
}
Check 'other lines are left alone' {
    foreach ($line in 'Get-Date >> ports', 'doodad VV ports', "echo 'doodad << ports'", '') {
        Same ($null -eq (& $rewrite $line)) $true
    }
}
