"""
Drive the Remote Desktop session in RDCMan in the background — without the
real mouse or keyboard, and with RDCMan behind other windows — so the PC can
be used while Best Practice is automated.

How (tested live on ygp-ts04, 18 Nov 2026):
  - See:   PrintWindow captures RDCMan even when it's covered by other windows
           (not when minimised — RDCMan must stay a normal window).
  - Click: mouse messages posted to the RDP client's input window (IHWindowClass).
  - Keys:  single keys (Esc, Enter, Backspace, arrows, Delete, F-keys) posted as
           WM_KEYDOWN/UP with their scan codes.
  - Text:  WM_CHAR per character — capitals and symbols arrive correctly.
  - NOT possible: Ctrl/Alt/Shift combinations (the RDP client takes modifier
           state from the real keyboard). Use menus or right-click menus instead;
           hotkey() raises so nothing silently goes wrong.

Copied into the dashy-weekly-report skill on 7 Dec 2026 so this project doesn't
depend on any other repo; only the pictures folder changed (now ./images).

Coordinates are in the remote desktop's own pixels at 1920x1200 (full-screen
RDCMan). RDCMan scales the 1920x1200 session down to fit its window; this
module scales the capture back up and scales clicks down.
"""
import ctypes
import os
import time
from collections import namedtuple
from pathlib import Path

import cv2
import numpy as np
import win32api
import win32con
import win32gui
import win32ui

user32 = ctypes.windll.user32
user32.SetProcessDPIAware()

# Defaults drive RDCMan at 1920x1200. To drive another Remote Desktop window (e.g. Garema's
# "jump-..." mstsc window, 22 Dec 2026) set RDP_WINDOW_TITLE to part of its title and
# RDP_REMOTE_W / RDP_REMOTE_H to that session's resolution before importing this module.
RDCMAN_TITLE = os.environ.get("RDP_WINDOW_TITLE", "Remote Desktop Connection Manager")
REMOTE_W = int(os.environ.get("RDP_REMOTE_W", 1920))
REMOTE_H = int(os.environ.get("RDP_REMOTE_H", 1200))
IMAGES = Path(__file__).resolve().parent / "images"  # reference pictures for find(); none needed yet
SCALES = (1.0, 0.98, 1.02, 0.96, 1.04)  # resampling to/from the window size blurs a little

Box = namedtuple("Box", "left top width height")


def center(box):
    return box.left + box.width // 2, box.top + box.height // 2


# ---------------------------------------------------------------- windows
def rdcman():
    hits = []
    win32gui.EnumWindows(lambda h, _: hits.append(h) if RDCMAN_TITLE in win32gui.GetWindowText(h) else None, None)
    return hits[0] if hits else None


def input_window(top=None):
    top = top or rdcman()
    if not top:
        return None
    kids = []
    win32gui.EnumChildWindows(top, lambda c, _: kids.append(c) or True, None)
    return next((c for c in kids if win32gui.GetClassName(c) == "IHWindowClass" and win32gui.IsWindowVisible(c)), None)


def _keep_on_main_display(top):
    """RDCMan maximised on a bigger second monitor (2880x1620, 21 Nov 2026) drew the
    1920x1200 session shrunk and cut off, so no picture matched and a finished report
    looked "still generating". Keep it on the main display, maximised there."""
    primary = win32api.MonitorFromPoint((0, 0), win32con.MONITOR_DEFAULTTOPRIMARY)
    if win32api.MonitorFromWindow(top, win32con.MONITOR_DEFAULTTONEAREST) == primary:
        return
    print("   ↩️ RDCMan was on another screen — moving it back to the main display (the automation needs it there).")
    win32gui.ShowWindow(top, win32con.SW_RESTORE)
    time.sleep(0.5)
    win32gui.SetWindowPos(top, 0, 50, 50, 1600, 1000, win32con.SWP_NOZORDER | win32con.SWP_NOACTIVATE)
    time.sleep(0.5)
    win32gui.ShowWindow(top, win32con.SW_MAXIMIZE)
    time.sleep(2)


def _need():
    top = rdcman()
    if not top:
        raise RuntimeError("❌ RDCMan isn't open.")
    if win32gui.IsIconic(top):
        win32gui.ShowWindow(top, win32con.SW_SHOWNOACTIVATE)  # restore without taking focus
        time.sleep(1)
    _keep_on_main_display(top)
    ih = input_window(top)
    if not ih:
        raise RuntimeError("❌ RDCMan has no remote desktop showing (not connected?).")
    return top, ih


def scale():
    _, ih = _need()
    _, _, w, _ = win32gui.GetClientRect(ih)
    return w / REMOTE_W


# ---------------------------------------------------------------- seeing
def capture(gray=False):
    """The remote desktop as a 1920x1200 image (numpy, BGR or gray)."""
    top, ih = _need()
    tl, tt, tr, tb = win32gui.GetWindowRect(top)
    il, it, ir, ib = win32gui.GetWindowRect(ih)
    if ir - il < 50 or ib - it < 50:
        # While connecting (e.g. behind the certificate warning) the remote panel has
        # zero height (19 Nov 2026) — same as "not connected yet" for callers.
        raise RuntimeError("❌ RDCMan's remote desktop isn't showing yet (still connecting).")
    w, h = tr - tl, tb - tt
    wdc = win32gui.GetWindowDC(top)
    mdc = win32ui.CreateDCFromHandle(wdc)
    sdc = mdc.CreateCompatibleDC()
    bmp = win32ui.CreateBitmap()
    bmp.CreateCompatibleBitmap(mdc, w, h)
    sdc.SelectObject(bmp)
    user32.PrintWindow(top, sdc.GetSafeHdc(), 2)  # PW_RENDERFULLCONTENT
    raw = np.frombuffer(bmp.GetBitmapBits(True), dtype=np.uint8).reshape(h, w, 4)
    win32gui.DeleteObject(bmp.GetHandle()); sdc.DeleteDC(); mdc.DeleteDC(); win32gui.ReleaseDC(top, wdc)
    remote = raw[max(it - tt, 0):ib - tt, max(il - tl, 0):ir - tl, :3]
    if remote.shape[1] < (ir - il) * 0.98 or remote.shape[0] < (ib - it) * 0.98:
        # A plain Remote Desktop (mstsc) window with scrollbars shows only part of the
        # session at 1:1 (22 Dec 2026): paste what is visible at the top-left of a blank
        # canvas rather than stretching it, so clicks still map 1:1 to remote pixels.
        canvas = np.zeros((REMOTE_H, REMOTE_W, 3), dtype=np.uint8)
        hh, ww = min(remote.shape[0], REMOTE_H), min(remote.shape[1], REMOTE_W)
        canvas[:hh, :ww] = remote[:hh, :ww]
        remote = canvas
    else:
        remote = cv2.resize(remote, (REMOTE_W, REMOTE_H), interpolation=cv2.INTER_CUBIC)
    return cv2.cvtColor(remote, cv2.COLOR_BGR2GRAY) if gray else np.ascontiguousarray(remote)


def screenshot(region=None):
    """Like pyautogui.screenshot(region=...) but of the remote desktop; returns raw bytes for comparison."""
    img = capture(gray=True)
    if region:
        x, y, w, h = region
        img = img[y:y + h, x:x + w]
    return img.tobytes()


def save(path):
    cv2.imwrite(str(path), capture())
    return Path(path)


def _template(path):
    p = Path(path)
    if not p.is_absolute():
        p = IMAGES / p
    t = cv2.imread(str(p), cv2.IMREAD_COLOR)  # colour: a greyed-out button looks the same as an active one in grey
    if t is None:
        raise FileNotFoundError(f"❌ Picture not found: {p}")
    return t


def _color_score(img, tmpl, box):
    """Colour match score of tmpl at exactly box (greyed-out vs active differs mainly in colour)."""
    patch = img[box.top:box.top + box.height, box.left:box.left + box.width]
    if patch.shape[:2] != tmpl.shape[:2]:
        return 0.0
    # A greyed-out button keeps its shape but loses its colour (export button: saturation
    # 32 active vs 0 greyed, 18 Nov 2026). If the picture has colour, the match must too.
    t_sat = float(cv2.cvtColor(tmpl, cv2.COLOR_BGR2HSV)[:, :, 1].mean())
    p_sat = float(cv2.cvtColor(patch, cv2.COLOR_BGR2HSV)[:, :, 1].mean())
    if t_sat > 10 and p_sat < 0.5 * t_sat:
        return 0.0
    return float(cv2.matchTemplate(patch, tmpl, cv2.TM_CCOEFF_NORMED)[0][0])


def _match(img, tmpl, region, scales=None, color=True):
    """Locate in greyscale (fast), then score in colour at that spot. Returns
    (colour_score, box, gray_result_map, sized_template) for the best scale."""
    ox = oy = 0
    if region:
        x, y, w, h = region
        img, ox, oy = img[y:y + h, x:x + w], x, y
    gimg = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    best = None
    for s in scales or SCALES:
        t = tmpl if s == 1.0 else cv2.resize(tmpl, None, fx=s, fy=s, interpolation=cv2.INTER_LINEAR)
        if t.shape[0] > img.shape[0] or t.shape[1] > img.shape[1]:
            continue
        res = cv2.matchTemplate(gimg, cv2.cvtColor(t, cv2.COLOR_BGR2GRAY), cv2.TM_CCOEFF_NORMED)
        _, gscore, _, (x, y) = cv2.minMaxLoc(res)
        if best is None or gscore > best[0]:
            best = (gscore, Box(int(x), int(y), t.shape[1], t.shape[0]), res, t)
        if gscore > 0.97:
            break  # good enough at this scale; skip the others
    if not best:
        return None
    _, box, res, t = best
    score = min(best[0], _color_score(img, t, box)) if color else best[0]
    return score, Box(box.left + ox, box.top + oy, box.width, box.height), res, t


def find(path, confidence=0.9, region=None, img=None, scales=None, color=True):
    """Box of the best match of a picture (path relative to ./images), or None.
    Same meaning of confidence as pyautogui (colour match). scales: sizes to try,
    for screens whose size varies (e.g. the remote lock screen). color=False matches
    shape only (e.g. a button whether greyed out or not)."""
    best = _match(capture() if img is None else img, _template(path), region, scales, color)
    return best[1] if best and best[0] >= confidence else None


def score(path, region=None, img=None):
    """Best match score of a picture (for checking/recapturing pictures)."""
    best = _match(capture() if img is None else img, _template(path), region)
    return round(best[0], 3) if best else 0.0


def find_all(path, confidence=0.9, region=None):
    """All non-overlapping matches, top to bottom."""
    img = capture()
    best = _match(img, _template(path), region)
    if not best:
        return []
    _, _, res, t = best
    th, tw = t.shape[:2]
    ox, oy = (region[0], region[1]) if region else (0, 0)
    ys, xs = np.where(res >= confidence)
    boxes = []
    for y, x in sorted(zip(ys, xs), key=lambda p: -res[p[0], p[1]]):
        b = Box(int(x) + ox, int(y) + oy, tw, th)
        if all(abs(b.left - o.left) > tw // 2 or abs(b.top - o.top) > th // 2 for o in boxes)                 and _color_score(img, t, b) >= confidence:
            boxes.append(b)
    return sorted(boxes, key=lambda b: b.top)


# ---------------------------------------------------------------- mouse
def _lparam(x, y):
    s = scale()
    return win32api.MAKELONG(int(round(x * s)), int(round(y * s)))


def _post(msg, wparam, lparam):
    _, ih = _need()
    win32api.PostMessage(ih, msg, wparam, lparam)


def click(x, y, hold=0.15):
    lp = _lparam(x, y)
    _post(win32con.WM_MOUSEMOVE, 0, lp); time.sleep(0.1)
    _post(win32con.WM_LBUTTONDOWN, win32con.MK_LBUTTON, lp); time.sleep(hold)
    _post(win32con.WM_LBUTTONUP, 0, lp); time.sleep(0.3)


def double_click(x, y):
    lp = _lparam(x, y)
    _post(win32con.WM_MOUSEMOVE, 0, lp); time.sleep(0.1)
    for msg in (win32con.WM_LBUTTONDOWN, win32con.WM_LBUTTONUP, win32con.WM_LBUTTONDBLCLK, win32con.WM_LBUTTONUP):
        _post(msg, win32con.MK_LBUTTON if msg != win32con.WM_LBUTTONUP else 0, lp); time.sleep(0.05)
    time.sleep(0.3)


def right_click(x, y):
    lp = _lparam(x, y)
    _post(win32con.WM_MOUSEMOVE, 0, lp); time.sleep(0.1)
    _post(win32con.WM_RBUTTONDOWN, win32con.MK_RBUTTON, lp); time.sleep(0.15)
    _post(win32con.WM_RBUTTONUP, 0, lp); time.sleep(0.5)


def click_box(box):
    click(*center(box))


# ---------------------------------------------------------------- keyboard
VK = {
    "enter": 0x0D, "esc": 0x1B, "tab": 0x09, "backspace": 0x08, "space": 0x20, "delete": 0x2E,
    "left": 0x25, "up": 0x26, "right": 0x27, "down": 0x28, "home": 0x24, "end": 0x23,
    "f2": 0x71, "f4": 0x73, "f5": 0x74, "f9": 0x78, "f10": 0x79,
}
EXTENDED = {"delete", "left", "up", "right", "down", "home", "end"}


def press(name, presses=1, interval=0.1):
    """A single key, e.g. press('enter'), press('tab', 3), or a letter/digit like press('y')."""
    vk = VK.get(name) or (win32api.VkKeyScan(name) & 0xFF if len(name) == 1 else None)
    if vk is None:
        raise ValueError(f"No key called {name!r}")
    sc = user32.MapVirtualKeyW(vk, 0)
    ext = (1 << 24) if name in EXTENDED else 0
    for _ in range(presses):
        _post(win32con.WM_KEYDOWN, vk, 1 | (sc << 16) | ext); time.sleep(0.05)
        _post(win32con.WM_KEYUP, vk, 1 | (sc << 16) | ext | (3 << 30)); time.sleep(interval)


def type_text(text, interval=0.08):
    """Type text exactly as given (capitals and symbols included)."""
    for ch in text:
        _post(win32con.WM_CHAR, ord(ch), 1)
        time.sleep(interval)


def hotkey(*names):
    raise NotImplementedError(
        f"Key combinations ({'+'.join(names)}) can't be sent to RDCMan in the background — "
        "use a menu or right-click menu instead.")


# ---------------------------------------------------------------- RDCMan's own menus (no mouse)
def rdcman_menu(*path):
    """Choose an RDCMan menu item via UI Automation, e.g. rdcman_menu('View', 'Client size', '1920 x 1200')."""
    from pywinauto import Desktop
    win = Desktop(backend="uia").window(handle=rdcman())
    item = win.child_window(title=path[0], control_type="MenuItem")
    for name in path[1:]:
        item.expand(); time.sleep(0.6)
        item = item.child_window(title=name, control_type="MenuItem")
    item.invoke()
    time.sleep(1)
