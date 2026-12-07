"""Open RDCMan and connect "YGP Belconnen" (ygp-ts04) for the weekly report's folder read.

Adapted on 7 Dec 2026, at Joshua's request, from the connect steps of the
disbursement project's BP login script. Only the connect part is copied. There is
deliberately NO password or MFA handling here:
  - RDCMan sends the saved (encrypted) password itself from ygp.rdg. Never open,
    print or copy that file.
  - The MFA code box appears inside the remote lock screen. Joshua types the code
    himself; Claude never types sign-in codes.
  - The Remote Desktop certificate warning is left for Joshua unless --accept-cert
    is given, and even then only when the warning names ygp-ts04.

Usage (from this scripts folder):
    py rdcman_connect.py              # check VPN, open RDCMan, select YGP Belconnen, Connect
    py rdcman_connect.py --accept-cert
Exit codes: 0 = connect started, 2 = NordLayer VPN not up, 3 = RDCMan/server not found.
Afterwards, look with:  py -c "import rdp_bg; rdp_bg.save(r'<folder>\\step.png')"
"""
import subprocess
import sys
import time
from pathlib import Path

import rdp_bg

# RDCMan and its connection file stay where Joshua's other automation keeps them.
# ygp.rdg holds the saved encrypted password, so it is never copied into this repo.
RDCMAN_DIR = Path(r"C:\Dev\YGP-Claude\Scripts\tools\RDCMan")
RDCMAN_EXE = RDCMAN_DIR / "RDCMan.exe"
RDCMAN_RDG = RDCMAN_DIR / "ygp.rdg"
SERVER_NODE = "YGP Belconnen.*"
CERT_SERVER = "ygp-ts04"


def vpn_up():
    """True when the NordLayer adapter is Up (it must be connected to Australia)."""
    cmd = ("Get-NetAdapter -IncludeHidden | Where-Object { $_.InterfaceDescription -match 'NordLayer' "
           "-and $_.Status -eq 'Up' } | Select-Object -ExpandProperty InterfaceDescription")
    out = subprocess.run(["powershell", "-NoProfile", "-Command", cmd], capture_output=True, text=True, timeout=30)
    return bool(out.stdout.strip())


def menu(*path):
    try:
        rdp_bg.rdcman_menu(*path)
        return True
    except Exception:
        return False


def open_rdcman():
    from pywinauto import Desktop
    top = rdp_bg.rdcman()
    if top is None:
        si = subprocess.STARTUPINFO()
        si.dwFlags |= subprocess.STARTF_USESHOWWINDOW
        si.wShowWindow = 4  # SW_SHOWNOACTIVATE: don't steal focus
        subprocess.Popen([str(RDCMAN_EXE), str(RDCMAN_RDG)], startupinfo=si, cwd=str(RDCMAN_DIR))
        for _ in range(60):
            time.sleep(1)
            top = rdp_bg.rdcman()
            if top:
                break
    if top is None:
        raise RuntimeError("RDCMan did not open within 60 seconds.")
    time.sleep(2)
    return Desktop(backend="uia").window(handle=top)


def close_rdcman():
    from pywinauto import Desktop
    import win32gui
    top = rdp_bg.rdcman()
    if top is None:
        return
    win32gui.PostMessage(top, 0x0010, 0, 0)  # WM_CLOSE
    time.sleep(3)
    for _ in range(2):
        hits = []
        win32gui.EnumWindows(lambda h, _: hits.append(h) if win32gui.GetWindowText(h) == "RDCMan" and win32gui.IsWindowVisible(h) else None, None)
        if not hits:
            break
        try:
            Desktop(backend="uia").window(handle=hits[0]).child_window(title="Yes", control_type="Button").invoke()
        except Exception:
            pass
        time.sleep(2)
    for _ in range(15):
        if rdp_bg.rdcman() is None:
            return
        time.sleep(1)


def connect(win):
    """Select YGP Belconnen and Session > Connect (restart RDCMan once if the tree is missing)."""
    for attempt in (1, 2):
        menu("View", "Server tree visibility", "Dock")
        time.sleep(0.5)
        node = win.child_window(title_re=SERVER_NODE, control_type="TreeItem")
        try:
            found = node.exists(timeout=5)
        except Exception:
            found = False  # UIA sometimes throws COMError reading the tree
        if found:
            break
        if attempt == 2:
            return None
        print("RDCMan's server tree isn't showing (only a thumbnail / no file loaded) - restarting RDCMan...")
        close_rdcman()
        win = open_rdcman()
    node.select()
    time.sleep(0.5)
    if not menu("Session", "Connect"):
        # Already connected (e.g. left on the lock screen): disconnect, then keep trying
        # Connect until RDCMan offers it again (7 Dec 2026: one try after 3 s left it
        # sitting on "Disconnected" until the 75 s stuck-retry kicked in).
        menu("Session", "Disconnect")
        for _ in range(10):
            time.sleep(2)
            if menu("Session", "Connect"):
                break
    time.sleep(2)
    menu("View", "Server tree visibility", "Hide")
    menu("View", "Client size", "1920 x 1200")
    return win


def handle_cert_warning(accept, wait=40):
    """Report (and optionally accept) the 'Remote Desktop Certificate Warning' for ygp-ts04."""
    from pywinauto import Desktop
    import win32gui
    end = time.time() + wait
    while time.time() < end:
        hits = []
        win32gui.EnumWindows(lambda h, _: hits.append(h) if "Certificate" in win32gui.GetWindowText(h) and win32gui.IsWindowVisible(h) else None, None)
        if hits:
            dlg = Desktop(backend="uia").window(handle=hits[0])
            text = " ".join(i.window_text() for i in dlg.descendants())
            if not accept:
                print("CERTIFICATE WARNING is open - Joshua to check it names ygp-ts04 and click 'Connect anyway'.")
                return
            if CERT_SERVER not in text.lower():
                print(f"Certificate warning doesn't mention {CERT_SERVER} - left for Joshua.")
                return
            for name in ("Connect anyway", "Yes", "Connect"):
                b = dlg.child_window(title=name, control_type="Button")
                if b.exists(timeout=0):
                    b.invoke()
                    print("Certificate warning for ygp-ts04 accepted.")
                    return
            print("Certificate warning open but no Connect button found - left for Joshua.")
            return
        try:
            rdp_bg.capture()
            print("Remote screen is showing (no certificate warning).")
            return
        except Exception:
            pass
        time.sleep(2)
    print("No certificate warning and no remote screen yet - still connecting.")


def main():
    if not vpn_up():
        print("NordLayer VPN is NOT connected. Ask Joshua to connect NordLayer to Australia, then rerun.")
        sys.exit(2)
    if not RDCMAN_EXE.is_file() or not RDCMAN_RDG.is_file():
        print(f"RDCMan or its connection file is missing under {RDCMAN_DIR}.")
        sys.exit(3)
    win = open_rdcman()
    if connect(win) is None:
        print("'YGP Belconnen' isn't in RDCMan's server tree, even after a restart.")
        sys.exit(3)
    handle_cert_warning("--accept-cert" in sys.argv)
    print("Connect started. Next: Joshua enters the MFA code in the RDCMan window if asked; "
          "then capture with rdp_bg.save() to check the desktop is showing.")


if __name__ == "__main__":
    main()
