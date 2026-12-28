# doodad help
function Get-DoodadHelp {
    @'
doodad << name          put the blob on your prompt to read, edit or copy (Enter runs it)
doodad >> name          run the blob right here
doodad VV name          list its variables
doodad AV name port=80  change a variable until this window closes (-Keep saves it)
doodad AV name port     the same, using your shell's own $port
doodad M name           write a new blob, or change one (-Temporary: until the PC restarts)
doodad M name { ... }   save what is in the brackets
doodad list             show every blob
doodad remove name      delete one

In a script, use "doodad show name" and "doodad run name" instead of the arrows.
'@
}
