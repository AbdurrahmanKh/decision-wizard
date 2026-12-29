#!/usr/bin/env python3
"""Opens the installed Decision Wizard app on a new round, only when the wizard can't know the round is there.

Usage: python3 open_app.py ROUND_FILE [--dry-run]

- The round's folder is one the wizard already saves answers into: nothing opens.
- Any other round: the installed app opens. When the round names its folder, the app names the round and offers to
  connect that folder; otherwise it just opens, and the user loads the file.
- The browser opens only when the app is surely not installed, which only Windows can tell.
- When it can't tell, nothing opens.

Prints one line: what it did, and what to tell the user. --dry-run prints it without opening anything.
Exits 0, or 1 when ROUND_FILE isn't a round.
"""

import base64
import glob
import json
import os
import re
import subprocess
import sys

WEB = "https://abdurrahmankh.github.io/decision-wizard/"
SCHEME = "web+dwizard"
NAME = "Decision Wizard"


def load(path):
    try:
        with open(path, encoding="utf-8-sig") as handle:
            data = json.load(handle)
    except (OSError, ValueError):
        return None
    return data if isinstance(data, dict) else None


def connected(folder):
    """The wizard saves answers into a round's own file, with the round beside them. A saved answers file the user
    downloaded, named <title>-answers-<date>, can hold the same, so it says nothing about the folder."""
    for path in glob.glob(os.path.join(glob.escape(folder), "*.json")):
        if re.search(r"-answers-\d{4}-\d\d-\d\d", os.path.basename(path)):
            continue
        data = load(path)
        meta = data.get("meta") if data else None
        if isinstance(meta, dict) and meta.get("tool") == "decision-wizard" and "round" in data:
            return True
    return False


def windows_app():
    """True when an installed app takes web+dwizard links, False when no app is there, None when unsure."""
    import winreg as reg

    def value(root, key, name):
        try:
            with reg.OpenKey(root, key) as handle:
                return str(reg.QueryValueEx(handle, name)[0])
        except OSError:
            return ""

    def each(root, key, count, read):
        try:
            with reg.OpenKey(root, key) as handle:
                return [read(handle, i) for i in range(reg.QueryInfoKey(handle)[count])]
        except OSError:
            return []

    roots = (reg.HKEY_CURRENT_USER, reg.HKEY_LOCAL_MACHINE)
    for root in roots:
        for _, capabilities, _ in each(root, r"Software\RegisteredApplications", 1, reg.EnumValue):
            kind = value(root, str(capabilities) + r"\URLAssociations", SCHEME)
            command = kind and value(reg.HKEY_CLASSES_ROOT, kind + r"\shell\open\command", "")
            program = re.match(r'\s*(?:"([^"]+)"|(\S+))', command or "")
            if program and os.path.isfile(program.group(1) or program.group(2)):
                return True
    # Installed, but its link isn't registered: opening the browser would be wrong.
    uninstall = r"Software\Microsoft\Windows\CurrentVersion\Uninstall"
    for root in roots:
        for key in each(root, uninstall, 0, reg.EnumKey):
            if value(root, uninstall + "\\" + key, "DisplayName") == NAME:
                return None
    return False


def app_installed():
    try:
        if sys.platform == "win32":
            return windows_app()
        if sys.platform == "darwin":
            found = glob.glob(os.path.expanduser("~/Applications/**/%s.app" % NAME), recursive=True)
            return True if found else None
        out = subprocess.run(["xdg-mime", "query", "default", "x-scheme-handler/" + SCHEME],
                             capture_output=True, text=True, timeout=10)
        return True if out.stdout.strip() else None
    except (OSError, subprocess.SubprocessError):
        return None


def open_link(link):
    try:
        if sys.platform == "win32":
            os.startfile(link)
            return True
        command = "open" if sys.platform == "darwin" else "xdg-open"
        return subprocess.run([command, link], capture_output=True, timeout=20).returncode == 0
    except (OSError, subprocess.SubprocessError):
        return False


def app_link(path, title, has_folder):
    if not has_folder:
        return SCHEME + ":open"
    ref = json.dumps({"file": os.path.basename(path), "title": title}, ensure_ascii=False)
    code = base64.urlsafe_b64encode(ref.encode("utf-8")).decode("ascii").rstrip("=")
    return SCHEME + ":open/" + code


def main():
    args = [a for a in sys.argv[1:] if a != "--dry-run"]
    dry = "--dry-run" in sys.argv[1:]
    if len(args) != 1:
        print(__doc__.strip())
        return 1
    path = os.path.abspath(args[0])
    data = load(path) or {}
    config = data.get("config") or (data.get("round") or {}).get("config") or {}
    title = config.get("title")
    if not title:
        print("Not a round: %s" % path)
        return 1

    has_folder = bool(config.get("folder"))
    if has_folder and connected(os.path.dirname(path)):
        print("Nothing opened: the wizard has this folder, so the round gets there by itself. Say it is ready.")
        return 0

    todo = "connect the round's folder once" if has_folder else "load the round's file"
    installed = app_installed()
    if installed and (dry or open_link(app_link(path, title, has_folder))):
        print("App opened, though it can stay behind other windows: tell the user to %s in it." % todo)
    elif installed is False and (dry or open_link(WEB)):
        print("Browser opened, since no app is installed: tell the user to load the round's file%s."
              % (" and connect its folder" if has_folder else ""))
    else:
        print("Nothing opened: tell the user to open their wizard, or %s without one, and %s." % (WEB, todo))
    return 0


if __name__ == "__main__":
    sys.exit(main())
