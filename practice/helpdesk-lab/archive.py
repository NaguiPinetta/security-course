"""Pack the attachments folder: python archive.py <label>   ->   archive-<label>.tar.gz

The label is a ticket title typed by a user, so it is untrusted input.
"""
import subprocess
import sys


def archive(label: str) -> int:
    # PLANTED (Lesson 7.3): the label is pasted into a shell command
    return subprocess.run(f"tar -czf archive-{label}.tar.gz attachments", shell=True).returncode


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("usage: python archive.py <label>")
    sys.exit(archive(sys.argv[1]))
