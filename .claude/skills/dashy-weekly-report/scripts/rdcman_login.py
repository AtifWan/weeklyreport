"""Sign in to the YGP Belconnen remote desktop (ygp-ts04) end to end: VPN -> RDCMan ->
certificate warning -> MFA code -> desktop. JOSHUA RUNS THIS HIMSELF:

    py C:\\Dev\\weeklyreport\\.claude\\skills\\dashy-weekly-report\\scripts\\rdcman_login.py

Claude only ever runs it with --stop-at-mfa (testing): that stops as soon as the MFA
box appears, before any secret is loaded or any code is typed. Claude never runs the
full sign-in and never types sign-in codes itself.

Adapted on 7 Dec 2026, at Joshua's request, from the disbursement project's BP login
(login_to_bp.py, Steps 1-5); the Best Practice launch (Steps 6-8) is not copied because
the weekly report only needs File Explorer on the remote desktop.

Secrets: the MFA secret is GPCLOUD_BP_TOTP_SECRET in the disbursement project's .env
(the old TOTP_SECRET has been rejected since 2 Dec 2026). It is loaded inside this
script only when the MFA box appears, and is never printed, logged or copied. RDCMan
sends the saved password from ygp.rdg itself. Never open, print or copy .env or ygp.rdg.

Stops and tells Joshua (never worked around):
  - a "Remote Desktop Gateway Credentials" window (re-save the password in RDCMan),
  - a certificate warning that doesn't name ygp-ts04,
  - an "add an authenticator / choose a method" screen instead of the code box
    (never enrol anything new),
  - the MFA code rejected 3 times, or no progress after 3 reconnects (check the VPN).
"""
import subprocess
import sys
import time
from pathlib import Path

import win32gui

import rdp_bg
from rdcman_connect import (CERT_SERVER, close_rdcman, connect, menu, open_rdcman,
                            vpn_up)

YGP = Path(r"C:\Dev\YGP-Claude\Scripts")
NORD_SCRIPT = YGP / "your_gp" / "other_test" / "nord_layer_connect.py"
ENV_FILE = YGP / "your_gp" / "doc_disburse" / ".env"
NOTES = Path(r"C:\Dev\dashy-notes")

MFA_SCALES = [s / 100 for s in range(85, 241, 5)]  # lock screen isn't drawn at a fixed size
MFA_CODE_BOX_OFFSET = (211, 96)                    # from the MFA dialog picture's top-left
HOTDOC_CLOSE_FROM_RIGHT = 28
CONTINUE_BELOW_BOX = 75  # lock screen at 1920x1200: box centre y=720, Continue y=795 (7 Dec 2026)
STUCK_AFTER = 75
MAX_RETRIES = 3
STOP_AT_MFA = "--stop-at-mfa" in sys.argv


def say(msg):
    print(msg, flush=True)


def banner(msg):
    say("\n" + "=" * 60 + f"\n{msg}\n" + "=" * 60)


def window_titled(text):
    hits = []
    win32gui.EnumWindows(lambda h, _: hits.append(h) if text in win32gui.GetWindowText(h)
                         and win32gui.IsWindowVisible(h) else None, None)
    return hits[0] if hits else None


def find(name, confidence=0.9, scales=None):
    try:
        return rdp_bg.find(name, confidence=confidence, scales=scales)
    except RuntimeError:
        return None  # nothing on the remote desktop yet


def remote_showing():
    try:
        rdp_bg.capture()
        return True
    except Exception:
        return False


def signed_in():
    return find("RDC_Desktop.png") is not None or find("RDC_BPLoggedIn.png") is not None


def find_mfa_code_box():
    box = find("RDC_MFABox.png", confidence=0.8, scales=MFA_SCALES)
    if box:
        return rdp_bg.center(box)
    dialog = find("RDC_MFADialog.png", confidence=0.8, scales=MFA_SCALES)
    if dialog:
        s = dialog.width / rdp_bg._template("RDC_MFADialog.png").shape[1]
        return (dialog.left + round(MFA_CODE_BOX_OFFSET[0] * s), dialog.top + round(MFA_CODE_BOX_OFFSET[1] * s))
    return None


def accept_certificate_warning(hwnd):
    """Click 'Connect anyway' only when the warning names ygp-ts04 (Joshua's OK, 7 Dec 2026)."""
    from pywinauto import Desktop
    try:
        dlg = Desktop(backend="uia").window(handle=hwnd)
        text = " ".join(i.window_text() for i in dlg.descendants())
        if CERT_SERVER not in text.lower():
            return False
        for name in ("Connect anyway", "Yes", "Connect"):
            b = dlg.child_window(title=name, control_type="Button")
            if b.exists(timeout=0):
                b.invoke()
                return True
    except Exception as e:
        say(f"Could not click the certificate warning automatically: {e}")
    return False


def ensure_vpn():
    if vpn_up():
        say("NordLayer VPN is up.")
        return
    say("NordLayer VPN is down - connecting to Australia (if NordLayer's tray icon can't be found, "
        "connect NordLayer to Australia by hand; it waits up to 3 minutes)...")
    rc = subprocess.run([sys.executable, str(NORD_SCRIPT)]).returncode
    if rc != 0 or not vpn_up():
        banner("STOP: NordLayer isn't connected to Australia. Connect it and run this again.")
        sys.exit(2)


def type_mfa_code():
    """Load the secret only now, inside this process; type a fresh code."""
    if STOP_AT_MFA:
        say("MFA box found - stopping here (--stop-at-mfa). No secret loaded, nothing typed.")
        sys.exit(0)
    import os
    import pyotp
    from dotenv import load_dotenv
    load_dotenv(ENV_FILE)
    secret = os.getenv("GPCLOUD_BP_TOTP_SECRET", "")
    if not secret:
        banner("STOP: GPCLOUD_BP_TOTP_SECRET isn't set in the disbursement .env.")
        sys.exit(4)
    totp = pyotp.TOTP(secret)
    remaining = totp.interval - (time.time() % totp.interval)
    if remaining < 5:
        time.sleep(remaining + 0.5)  # don't type a code that's about to expire
    rdp_bg.type_text(totp.now())
    time.sleep(0.5)
    rdp_bg.press("enter")


def close_hotdoc():
    if not find("RDC_HotDocLogin.png"):
        return
    title = find("RDC_HotDocTitle.png", confidence=0.8)
    if title:
        say("Closing the HotDoc login panel...")
        rdp_bg.click(title.left + title.width - HOTDOC_CLOSE_FROM_RIGHT, title.top + title.height // 2)
        time.sleep(2)


def main():
    ensure_vpn()
    say("Step 1: opening RDCMan with the YGP connection file...")
    win = open_rdcman()
    if rdp_bg.input_window() is not None and signed_in():
        say("Already signed in - nothing to do.")
        menu("View", "Server tree visibility", "Hide")
        menu("View", "Client size", "1920 x 1200")
        close_hotdoc()
        return
    say("Step 2: connecting to YGP Belconnen...")
    win = connect(win)
    if win is None:
        banner("STOP: 'YGP Belconnen' isn't in RDCMan's server tree, even after a restart.")
        sys.exit(3)

    say("Step 3: certificate warning / MFA / desktop...")
    mfa_done, mfa_attempts, mfa_time, retries = False, 0, 0.0, 0
    last_box = None
    start = last_progress = time.time()
    logged_in = False
    while time.time() - start < 360 + STUCK_AFTER * MAX_RETRIES:
        if not mfa_done and time.time() - last_progress > STUCK_AFTER:
            if retries >= MAX_RETRIES:
                break
            retries += 1
            if retries == 1:
                say(f"Nothing after {STUCK_AFTER}s - reconnecting (retry {retries}/{MAX_RETRIES})...")
                menu("Session", "Disconnect")
                time.sleep(3)
            else:
                say(f"Still stuck - restarting RDCMan (retry {retries}/{MAX_RETRIES})...")
                close_rdcman()
                win = open_rdcman()
            win = connect(win) or win
            last_progress = time.time()
            continue

        if window_titled("Remote Desktop Gateway Credentials"):
            banner("STOP: RDCMan is asking for the gateway password. Re-save it in RDCMan\n"
                   "(YGP > Properties > Logon Credentials), then run this again.")
            sys.exit(5)
        if remote_showing():
            last_progress = time.time()

        cert = window_titled("Remote Desktop Certificate Warning")
        if cert:
            last_progress = time.time()
            if accept_certificate_warning(cert):
                say("Certificate warning for ygp-ts04 accepted.")
            else:
                banner("ACTION: a certificate warning that doesn't name ygp-ts04 is open.\n"
                       "Check it yourself; this script continues once it's closed.")
            while window_titled("Remote Desktop Certificate Warning"):
                time.sleep(1)
            continue

        box = find_mfa_code_box()
        if box and mfa_done and time.time() - mfa_time < 20:
            time.sleep(2)  # code just submitted; give the server time
            continue
        if box:
            last_progress = time.time()
            if STOP_AT_MFA:
                NOTES.mkdir(parents=True, exist_ok=True)
                rdp_bg.save(NOTES / "rdcman_mfa_screen.png")
                say(f"MFA box found at {box} - stopping here (--stop-at-mfa). No secret loaded, nothing typed.")
                sys.exit(0)
            if mfa_attempts >= 3:
                banner("STOP: the MFA code was not accepted after 3 attempts.")
                sys.exit(6)
            mfa_attempts += 1
            say(f"MFA screen found (attempt {mfa_attempts}).")
            rdp_bg.click(*box)
            time.sleep(0.5)
            rdp_bg.press("end")
            rdp_bg.press("backspace", presses=12, interval=0.03)  # clear a failed attempt
            type_mfa_code()
            # 7 Dec 2026: the posted Enter didn't always reach the lock screen (code left
            # sitting in the box). Also click Continue, which sits ~75 px below the box centre.
            time.sleep(3)
            if not signed_in():
                rdp_bg.click(box[0] - 10, box[1] + CONTINUE_BELOW_BOX)
            say("MFA code entered.")
            mfa_done, mfa_time, last_box = True, time.time(), box
            time.sleep(10)
            continue

        # Once digits are typed, the "Enter code" placeholder is gone and the box no longer
        # matches. If we're still not signed in 25 s after a submit, clear and try again.
        if mfa_done and last_box and not signed_in() and time.time() - mfa_time > 25 and remote_showing():
            if mfa_attempts >= 3:
                banner("STOP: the MFA code was not accepted after 3 attempts.")
                sys.exit(6)
            mfa_attempts += 1
            say(f"Still on the sign-in screen - retyping the code (attempt {mfa_attempts}).")
            rdp_bg.click(*last_box)
            time.sleep(0.5)
            rdp_bg.press("end")
            rdp_bg.press("backspace", presses=12, interval=0.03)
            type_mfa_code()
            time.sleep(3)
            if not signed_in():
                rdp_bg.click(last_box[0] - 10, last_box[1] + CONTINUE_BELOW_BOX)
            mfa_time = time.time()
            time.sleep(10)
            continue

        if signed_in() and (mfa_done or time.time() - start > 20):
            logged_in = True
            break
        time.sleep(2)

    if not logged_in:
        NOTES.mkdir(parents=True, exist_ok=True)
        shot = NOTES / "rdcman_login_timeout.png"
        try:
            rdp_bg.save(shot)
        except Exception:
            shot = "(nothing on the remote desktop to capture)"
        banner("STOP: couldn't get past the Remote Desktop sign-in "
               f"(MFA {'entered' if mfa_done else 'never shown'}, {retries} reconnect(s)).\n"
               "If an 'add an authenticator / choose a method' screen is showing, don't enrol anything.\n"
               f"Check NordLayer is on Australia and try again. Capture: {shot}")
        sys.exit(7)

    say("Step 4: signed in to the remote desktop.")
    time.sleep(3)
    close_hotdoc()
    say("Done - RDCMan is signed in. Leave it as a normal window (not minimised); Claude takes over from here.")


if __name__ == "__main__":
    main()
