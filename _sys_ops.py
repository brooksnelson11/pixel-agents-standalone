#!/usr/bin/env python3
"""System operations helper - runs from pixel-agents-standalone but acts on the whole VPS."""
import os, shutil, subprocess, datetime, sys

CT = "America/Chicago"

def log(msg):
    ts = datetime.datetime.now().strftime("%Y-%m-%d %H:%M CT")
    line = f"[{ts}] {msg}\n"
    with open("/root/agent-comms/activity.log", "a") as f:
        f.write(line)
    print(line, end="")

def step0_deconflict():
    """Rename competing inbox tasks to .done so executor won't double-run."""
    inbox = "/root/agent-comms/inbox"
    if not os.path.exists(inbox):
        os.makedirs(inbox, exist_ok=True)
        log("STEP 0: Created inbox dir (was missing)")
        return

    patterns = ["00-notify", "council-fix", "finish-agent-center", "phase2-"]
    renamed = []
    for fname in os.listdir(inbox):
        if fname.endswith(".md") and any(fname.startswith(p) for p in patterns):
            src = os.path.join(inbox, fname)
            dst = src[:-3] + ".done"
            os.rename(src, dst)
            renamed.append(fname)
    if renamed:
        log(f"STEP 0: Renamed {len(renamed)} inbox files to .done: {renamed}")
    else:
        log("STEP 0: No matching inbox files to de-conflict")

    # Check / install earlyoom
    result = subprocess.run(["which", "earlyoom"], capture_output=True, text=True)
    if result.returncode == 0:
        log("STEP 0: earlyoom already installed")
    else:
        log("STEP 0: earlyoom not found — installing...")
        r = subprocess.run(["apt-get", "install", "-y", "earlyoom"], capture_output=True, text=True)
        if r.returncode == 0:
            log("STEP 0: earlyoom installed OK")
        else:
            log(f"STEP 0: earlyoom install failed: {r.stderr.strip()[:200]}")

def list_inbox():
    inbox = "/root/agent-comms/inbox"
    if os.path.exists(inbox):
        files = os.listdir(inbox)
        print("INBOX FILES:", files)
        return files
    print("INBOX DIR NOT FOUND")
    return []

def list_outbox():
    outbox = "/root/agent-comms/outbox"
    if os.path.exists(outbox):
        files = os.listdir(outbox)
        print("OUTBOX FILES:", files)
        return files
    print("OUTBOX DIR NOT FOUND")
    return []

if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "list"
    if cmd == "step0":
        step0_deconflict()
    elif cmd == "list":
        list_inbox()
        list_outbox()
    elif cmd == "log":
        log(" ".join(sys.argv[2:]))
