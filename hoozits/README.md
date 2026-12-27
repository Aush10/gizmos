# Hoozits

A bin of prewritten messages that lets one AI set another to work without writing its prompt.
Codex sends a hoozit by name and Claude gets the words you approved. It's one-way: nothing goes back to Codex.

This first version has one job, **which-files-changed**: Codex sends it, Claude looks at your Gizmo folder,
and you get the list. It can only look at files.

## What you need

- [Node.js](https://nodejs.org) 22.18 or newer
- [Claude Code](https://code.claude.com/docs/en/quickstart), signed in: type `claude` in a terminal to check
- [Git for Windows](https://git-scm.com/downloads/win), if you're on Windows
- Codex, with its `codex` command working in a terminal

## Set it up

1. Double-click **Hoozits.cmd** in this folder. (On Mac or Linux, run `node src/bin/admin.ts` here.)
2. Pick **1**, then the number beside `which-files-changed`. Paste the path of your Gizmo folder when it asks.
3. Read the words, then type `yes` to switch it on.
4. Pick **4**, paste the line it shows into a terminal, and restart Codex.
5. Ask Codex: *"Send the which-files-changed hoozit."*
6. In Hoozits, pick **2** a minute or so later to see the list of files.

Move this folder later and you'll need to repeat step 4.

## Good to know

- **Only you switch hoozits on.** An AI can suggest one, and it waits in the menu, switched off, until you've read it.
- **Any change switches it off.** That covers the words, the answers and the folder.
- **Codex only hears whether it was sent.** How the job went is in the menu under **2**, for whoever notices.
- **Claude starts fresh each time.** It doesn't know what was said in a chat you have open.
- **Each run uses your Claude plan**, the same as asking Claude yourself.
- **The canned answers** are how a job can end in your history. You can edit them in `answers.json`,
  in the Hoozits folder in your home folder.
- **It isn't a lock.** An AI that can run any command on your computer could start Claude itself, or change the files
  in your Hoozits folder. Keep Codex asking you before it runs commands outside its project.

## If it says a hoozit is broken

Pick **2** in the menu for the reason. If Claude Code wasn't found, add this to `settings.json` in your Hoozits
folder, with the real path: `"claudeCommand": ["C:\\path\\to\\claude.exe"]`

## For developers

`npm install`, then `npm test`. There are no runtime dependencies.

| Folder | What it does |
|---|---|
| `src/cards` | Cards, canned answers and approvals |
| `src/jostler` | The Jostler: checks each request, stops repeats and clashes, keeps the history |
| `src/deliver` | Starts Claude and reads its answer |
| `src/server` | The tools an asking AI gets, over MCP |
| `src/admin` | The menu |
| `starter` | The cards and answers a new bin begins with |
