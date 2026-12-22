"""Screenshot the six Scanner folders on the YGP Belconnen remote desktop (ygp-ts04).

Run AFTER Joshua has signed RDCMan in (rdcman_login.py) and the remote desktop shows.
Read-only: opens folders and takes captures; never opens, moves or deletes files.

    py read_scanner_folders.py <output folder>

Path (found 7 Dec 2026): This PC > General (G:) > Scanner. On this server, double-click
and Enter on a folder/drive in File Explorer didn't open it through RDCMan's background
input; right-click > Open (the first menu item) does. Typing a path into the address bar
dropped characters, so navigation is by clicks. Positions are 1920x1200 remote pixels with
File Explorer maximised and sorted by Name; if the Scanner folder list changes, check the
row positions on a capture first.
"""
import sys
import time
from pathlib import Path

import rdp_bg

OUT = Path(sys.argv[1] if len(sys.argv) > 1 else r"C:\Dev\dashy-notes")
OUT.mkdir(parents=True, exist_ok=True)

EXPLORER_TASKBAR = (774, 1168)
THIS_PC_NAV = (474, 503)        # in a fresh, not-maximised Explorer window
MAXIMISE_FRESH = (1453, 153)
G_DRIVE = (390, 420)            # "General (G:)" in This PC, maximised
SCANNER_ROW = (328, 195)        # first row in G:\
BACK = (28, 97)
AWAY = (1500, 1050)             # empty spot to park the pointer (no tooltips)
OPEN_BELOW = (72, 25)           # "Open" relative to the right-click point

# Rows in G:\Scanner sorted by Name (7 Dec 2026)
FOLDERS = [
    ("1 Direct to Patient File - Crace", 323),
    ("1 Direct to Patient File - Denman", 355),
    ("1 Direct to Patient File - Lyneham", 387),
    ("1 Faxes to be sent Out - Crace", 483),
    ("1 Faxes to be sent Out - Denman", 515),
    ("1 Faxes to be sent Out - Lyneham", 547),
]


def park():
    rdp_bg._post(0x0200, 0, rdp_bg._lparam(*AWAY))  # WM_MOUSEMOVE: tooltips go away
    time.sleep(1.5)


def open_item(x, y, wait=5):
    rdp_bg.right_click(x, y)
    time.sleep(1.5)
    rdp_bg.click(x + OPEN_BELOW[0], y + OPEN_BELOW[1])
    time.sleep(wait)


def main():
    rdp_bg.capture()  # raises if RDCMan isn't signed in / showing
    try:
        rdp_bg.rdcman_menu("View", "Client size", "1920 x 1200")
    except Exception as e:  # 22 Dec 2026: menu item not found; rdcman_login.py already set 1920x1200
        print("Client size menu step skipped:", type(e).__name__)
    time.sleep(2)
    rdp_bg.click(*EXPLORER_TASKBAR)
    time.sleep(5)
    rdp_bg.click(*THIS_PC_NAV)
    time.sleep(3)
    rdp_bg.click(*MAXIMISE_FRESH)
    time.sleep(3)
    open_item(*G_DRIVE)
    open_item(*SCANNER_ROW)
    park()
    rdp_bg.save(OUT / "scanner_list.png")
    for name, y in FOLDERS:
        open_item(330, y)
        park()
        path = OUT / (name.replace(" ", "_") + ".png")
        rdp_bg.save(path)
        print("saved", path)
        rdp_bg.click(*BACK)
        time.sleep(4)
    print("Done. Check each capture's title bar names the right folder before reading it.")


if __name__ == "__main__":
    main()
