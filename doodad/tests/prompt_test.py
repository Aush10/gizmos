"""Types into a real PowerShell window and checks what comes back.

Installs Doodad and saves blobs in Documents, so run it only where that is fine: a CI machine, or with HOME set to a throwaway folder.
Needs: pip install pyte (and pywinpty on Windows). Usage: python prompt_test.py [path to pwsh]
"""
import os, re, subprocess, sys, tempfile, time

import pyte

PWSH = sys.argv[1] if len(sys.argv) > 1 else "pwsh"
HERE = os.path.dirname(os.path.abspath(__file__))
WINDOWS = os.name == "nt"
os.environ.pop("DOODAD_HOME", None)  # use the real default folder, as a new user would
WORK = tempfile.mkdtemp(prefix="doodad-work-")


ROWS, COLUMNS = 50, 200


class Terminal:
    """A PowerShell window plus a picture of its screen, so tests read what a person would see."""

    def __init__(self):
        self.screen = pyte.Screen(COLUMNS, ROWS)
        self.stream = pyte.Stream(self.screen)
        args = [PWSH, "-NoLogo"]
        if WINDOWS:
            from winpty import PtyProcess
            self.process = PtyProcess.spawn(args, cwd=WORK, dimensions=(ROWS, COLUMNS))
        else:
            import fcntl, pty, struct, termios
            pid, self.fd = pty.fork()
            if pid == 0:
                os.chdir(WORK)
                os.environ["TERM"] = "xterm"
                os.execvp(PWSH, args)
            fcntl.ioctl(self.fd, termios.TIOCSWINSZ, struct.pack("HHHH", ROWS, COLUMNS, 0, 0))
        if WINDOWS:
            import threading
            threading.Thread(target=self._pump, daemon=True).start()

    def _pump(self):
        try:
            while True:
                self.stream.feed(self.process.read(4096))
        except EOFError:
            pass

    def _read(self):
        if WINDOWS:
            time.sleep(0.1)
            return
        import select
        if select.select([self.fd], [], [], 0.1)[0]:
            data = os.read(self.fd, 65536).decode("utf8", "replace")
            self.stream.feed(data)
            if "\x1b[6n" in data:
                os.write(self.fd, b"\x1b[1;1R")  # the shell asks where the cursor is

    def write(self, text):
        for letter in text:
            self.process.write(letter) if WINDOWS else os.write(self.fd, letter.encode())
            time.sleep(0.02)

    def text(self):
        return "\n".join(line.rstrip() for line in list(self.screen.display)).strip()

    def wait(self, wanted, seconds=30):
        end = time.time() + seconds
        while time.time() < end:
            self._read()
            if re.search(wanted, self.text()):
                return
        raise SystemExit(f"FAIL: never saw {wanted!r}. The screen said:\n{self.text()[-1500:]}")

    def settle(self, seconds=1.5):
        end = time.time() + seconds
        while time.time() < end:
            self._read()

    def clear(self):
        self.write("\x0c")  # Ctrl+L
        self.settle(0.7)

    def type(self, line, wanted, clear=True):
        if clear:
            self.clear()
        self.write(line + "\r")
        self.wait(wanted)
        self.settle(0.5)
        print("  ok   ", line)


def script(name):
    subprocess.run([PWSH, "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", os.path.join(HERE, "..", name)], check=True)


script("install-doodad.ps1")
script("install-doodad.ps1")  # installing twice must be the same as once
shell = Terminal()
shell.wait(r"PS .*>", 90)
shell.settle()

# Marks are written so that the typed line itself can never look like the answer.
shell.type("doodad M two { $n = 20; $mark = 'x' * 3; \"n=$n\"; \"mark-$mark\" }", r"Saved two")
shell.type("doodad >> two", r"n=20\s+mark-xxx")
shell.type("\"kept $($n + 1)\"", r"kept 21")
shell.type("doodad AV two n=30", r"\$n is now 30")
shell.type("doodad>>two", r"n=30\s+mark-xxx")
shell.type("doodad VV two", r"\$n\s+30\s+changed in this window")

shell.clear()
shell.write("doodad << two\r")
shell.settle(3)
if "mark-xxx" in shell.text() or "$n = 30" not in shell.text():
    raise SystemExit(f"FAIL: << should show the blob without running it:\n{shell.text()[-800:]}")
print("  ok    doodad << two (shown, not run)")
shell.type("", r"n=30\s+mark-xxx", clear=False)
print("  ok    Enter then runs it")

shell.type("doodad << tow", r"Did you mean 'two'")
shell.type("doodad >> tow", r"Did you mean 'two'")
shell.type("\"files: $((Get-ChildItem).Count)\"", r"files: 0")
shell.type("doodad >> two | ForEach-Object { \"[$_]\" }", r"\[n=30\]")

# A blob that is too long becomes a program.
shell.type("doodad M long ('#' + 'y' * 3000)", r"full program instead\? \(y/n\)")
shell.type("y", r"Made a program", clear=False)

# Writing a blob in an editor. The "editor" here just writes one line into the file.
editor = os.path.join(WORK, "editor.cmd" if WINDOWS else "editor.sh")
with open(editor, "w") as f:
    f.write("@>%1 echo 6 * 7\r\n@exit\r\n" if WINDOWS else "#!/bin/sh\necho '6 * 7' > \"$1\"\n")
os.chmod(editor, 0o755)
shell.type(f"$env:EDITOR = '{editor}'", r"PS .*>$")
shell.type("doodad M sum", r"press Enter here")
shell.settle(3)
shell.type("", r"Saved sum \(5 of", clear=False)
shell.type("doodad >> sum", r"\b42\b")

script("uninstall-doodad.ps1")
fresh = Terminal()
fresh.wait(r"PS .*>", 90)
fresh.settle()
fresh.type("doodad list", r"not recognized")
print("prompt test passed")
