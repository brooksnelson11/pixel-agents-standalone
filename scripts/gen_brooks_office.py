#!/usr/bin/env python3
"""Brooks's Agent Center office — vibrant checkered carpets, themed rooms, and
wall signage CENTERED on each room's wall.

Top row = three rooms: KANBAN (blue) | IMPROVER (amber) | STUDIO (purple).
Bottom-right = WAR ROOM (the meeting room, red signage). Main floor between.
Floors are solid colorized tiles (no floors.png), so "checkered" = alternating
two colors per tile parity. Preview with scripts/render_preview.ts before restart.
"""
import json, os
from collections import Counter

COLS, ROWS = 36, 22
WALL, F = 0, 1
GLYPH_PX = 6  # font cell width (GLYPH_W 5 + 1 space)

def CC(h, s, b, c=8):
    return {"h": h, "s": s, "b": b, "c": c, "colorize": True}

PAL = {
    "main":     (CC(196, 30, 34), CC(196, 30, 22)),
    "rug":      (CC(38, 70, 30),  CC(28, 78, 20)),
    "kanban":   (CC(212, 58, 26), CC(212, 58, 14)),
    "improver": (CC(40, 60, 30),  CC(34, 66, 20)),
    "studio":   (CC(292, 56, 28), CC(316, 52, 22)),
    "war":      (CC(0, 62, 22),   CC(0, 55, 12)),   # menacing dark red meeting room
}
TRIM = CC(45, 55, 40)

tiles = [F] * (COLS * ROWS)
tcol = [None] * (COLS * ROWS)
def idx(c, r): return r * COLS + c

def floor(c, r, pal):
    a, b = pal
    tiles[idx(c, r)] = F
    tcol[idx(c, r)] = dict(a if (c + r) % 2 == 0 else b)

def trim(c, r):
    tiles[idx(c, r)] = F
    tcol[idx(c, r)] = dict(TRIM)

def wall(c, r):
    tiles[idx(c, r)] = WALL
    tcol[idx(c, r)] = None

for r in range(ROWS):
    for c in range(COLS):
        floor(c, r, PAL["main"])
for c in range(COLS):
    wall(c, 0); wall(c, ROWS - 1)
for r in range(ROWS):
    wall(0, r); wall(COLS - 1, r)

def room(left, top, right, bottom, pal):
    for c in range(left, right + 1):
        for r in range(top, bottom + 1):
            if c in (left, right) or r in (top, bottom):
                trim(c, r)
            else:
                floor(c, r, pal)

def wall_run(cells, door):
    for (c, r) in cells:
        if (c, r) != door:
            wall(c, r)

# --- Three top rooms (interiors), each exits DOWN to the main floor via a bottom door ---
# KANBAN: cols 1-10 | IMPROVER: cols 12-22 | STUDIO: cols 24-34   (walls at col 11 and col 23)
room(1, 1, 10, 7, PAL["kanban"])
room(12, 1, 22, 7, PAL["improver"])
room(24, 1, 34, 7, PAL["studio"])
for cc in (11, 23):                       # vertical dividers between the top rooms
    wall_run([(cc, r) for r in range(0, 9)], door=None)
wall_run([(c, 8) for c in range(1, 11)],  door=(5, 8))    # KANBAN bottom + door
wall_run([(c, 8) for c in range(12, 23)], door=(17, 8))   # IMPROVER bottom + door
wall_run([(c, 8) for c in range(24, 35)], door=(29, 8))   # STUDIO bottom + door

# --- WAR ROOM (meeting room), bottom-right ---
room(25, 14, 34, 20, PAL["war"])
# Door on the LEFT wall (facing the main floor where agents work) so the TOP wall
# is solid all the way across — the "WAR ROOM" sign sits on an unbroken wall.
wall_run([(24, r) for r in range(13, 21)], door=(24, 17))
wall_run([(c, 13) for c in range(24, 35)], door=None)

# CEO office (far right, between Studio and War Room) — executive gold/black.
# Reuses the studio wall (row 8) as its ceiling and the war-room wall (row 13) as
# its floor → a roomy 4-row interior (rows 9-12, cols 27-33) for desk + TV + decor.
PAL["ceo"] = (CC(45, 78, 32), CC(45, 48, 14))
for c in range(27, 35):                    # fill to col 34 (outer wall is col 35) — no blue gap
    for r in range(9, 13):
        floor(c, r, PAL["ceo"])
wall_run([(26, r) for r in range(9, 13)], door=(26, 10))   # left wall + door to the floor

# --- Center rug on the main floor ---
for c in range(6, 19):
    for r in range(11, 18):
        if tiles[idx(c, r)] != WALL:
            if c in (6, 18) or r in (11, 17):
                trim(c, r)
            else:
                floor(c, r, PAL["rug"])

# ================= Furniture =================
furniture = []
_uid = [0]
def uid():
    _uid[0] += 1; return f"f{_uid[0]}"
FOOT = {'desk': (2, 2), 'chair': (1, 1), 'plant': (1, 1), 'bookshelf': (1, 2),
        'cooler': (1, 1), 'whiteboard': (2, 1), 'pc': (1, 1), 'lamp': (1, 1),
        'guitar': (1, 2), 'amp': (1, 1), 'poster_ut': (1, 1), 'poster_music': (1, 1),
        'poster_markets': (1, 1), 'poster_trackers': (1, 1),
        'nameplate': (2, 1), 'tv': (2, 1), 'poster_mountains': (1, 1), 'photo': (1, 1),
        'beaker': (1, 1), 'gear': (1, 1), 'poster_mountjoy': (3, 1), 'poster_srv': (2, 1),
        'cactus': (1, 1), 'redbutton': (1, 1), 'recliner': (1, 1), 'couch': (2, 1),
        'poster_bears': (2, 1), 'boardroom_table': (3, 3), 'headchair': (1, 1)}
for _k in ('taleb', 'dalio', 'buffett', 'musk', 'yunus', 'karpathy', 'grove', 'fkj', 'brooks'):
    FOOT['nameplate_' + _k] = (2, 1)   # baked per-agent plaques (name in the sprite)
def fits(t, c, r):
    w, h = FOOT[t]
    if c < 0 or r < 0 or c + w > COLS or r + h > ROWS: return False
    return all(tiles[idx(c + dc, r + dr)] != WALL for dc in range(w) for dr in range(h))
def place(t, c, r, oid=None):
    if not fits(t, c, r):
        print(f"  SKIP {t} ({c},{r})"); return False
    furniture.append({"uid": oid or uid(), "type": t, "col": c, "row": r}); return True

def place_wall(t, c, r, oid=None):
    # Posters mount ON walls — bypass the wall check, just stay in bounds.
    w, h = FOOT[t]
    if c < 0 or r < 0 or c + w > COLS or r + h > ROWS:
        print(f"  SKIP(wall) {t} ({c},{r})"); return False
    furniture.append({"uid": oid or uid(), "type": t, "col": c, "row": r}); return True

seats = 0
ACCENT = {"taleb": "#f97316", "dalio": "#818cf8", "buffett": "#34d399",
          "musk": "#ec4899", "yunus": "#fbbf24", "fkj": "#a78bfa", "karpathy": "#5eead4", "grove": "#f59e0b"}
agent_plates = []   # (name, deskCol, accent) → nameplate labels added later

# Row 10 = the exec desks (one per agent), each clickable → that agent's profile
ROW10 = [(2, "taleb", "TALEB"), (6, "dalio", "DALIO"), (10, "buffett", "BUFFETT"),
         (14, "musk", "MUSK"), (18, "karpathy", "KARPATHY")]
for (c, key, nm) in ROW10:
    place('desk', c, 10, 'obj:agent_' + key)
    place('nameplate_' + key, c, 10)               # plaque at BACK/top — seated head won't block it
    place('pc', c, 11)                             # computer at FRONT, right in front of their hands
    if place('chair', c, 12): seats += 1
place('desk', 21, 10, 'obj:agent_yunus'); place('nameplate_yunus', 21, 10); place('pc', 21, 11); place('chair', 21, 12); seats += 1
# Bottom desks — moved UP to row 16 (chair at 18) so there's clear room to sit behind
for c in (2, 6, 10, 14, 18, 21):
    place('desk', c, 16); place('pc', c, 17)      # computer at the front edge
    if place('chair', c, 18): seats += 1

# KANBAN room: the Kanban board + the Projects report board (paired) + voice unit + shelves + greenery
place('whiteboard', 5, 3, 'obj:kanban')
place('whiteboard', 7, 3, 'obj:projects')   # 📂 Projects → the native report dashboard (team/individual/all)
place('cooler', 9, 3, 'obj:voice')
place('bookshelf', 1, 1); place('bookshelf', 2, 1); place('plant', 10, 1); place('plant', 1, 7)

# GROVE room: the Operator's desk (centered) + decor
place('desk', 16, 3, 'obj:agent_grove'); place('nameplate_grove', 16, 3); place('pc', 16, 4); place('chair', 16, 5)
place('bookshelf', 13, 6); place('lamp', 21, 6)
# Mad-scientist lab: Brooks's cacti + beakers + gears (improvement signals, not corny)
place('cactus', 13, 1); place('cactus', 21, 1)
place('beaker', 14, 1); place('beaker', 18, 3); place('beaker', 12, 6)
place('gear', 22, 6); place('gear', 20, 2)

# STUDIO room: a real music studio — setlist board (→ gigs) + guitars, bass, amp, music poster
place('whiteboard', 29, 3, 'obj:studio')
place('guitar', 27, 5); place('guitar', 33, 5)  # guitars + bass
place('amp', 31, 6); place('amp', 25, 1, 'obj:adstudio')  # top-left speaker → 🎵 Ad Studio (Marketing Studio)
place('poster_music', 33, 1, 'obj:music')   # 🎵 click → music site
# FKJ (Music Director) works in the Studio
place('desk', 24, 3, 'obj:agent_fkj'); place('nameplate_fkj', 24, 3); place('pc', 24, 4); place('chair', 24, 5)

# CEO office (cols 27-34, rows 9-12). Clean layout: work desk flush to the RIGHT
# wall; a TV lounge on the LEFT where Brooks kicks back (chair under the TV); his
# guitars + UT Power-T + Smoky Mountains across the back wall.
place('desk', 33, 9); place('nameplate_brooks', 33, 9); place('pc', 33, 10)  # desk up 1 so the chair tucks in
place('chair', 33, 11); seats += 1                     # work chair (tucks at the desk)
place('tv', 27, 9, 'obj:tv')                           # clickable TV → YouTube
place('couch', 27, 11)                                 # CEO's 2-wide couch — faces the TV (orientation 'back')
# Framed art HUNG ON THE WALL (row 8 = the wall band above the room, not the floor),
# above the TV and clear of the doorway (col 29) and the CEO label (cols 30-34).
place_wall('poster_ut', 27, 8)                         # 🍊 Power T — on the wall
place_wall('poster_mountains', 28, 8, 'obj:cal')      # 🏔 Smoky Mountains (above TV) → UT academic calendar
place('guitar', 30, 9); place('guitar', 31, 9)         # electric + acoustic, back-center
place('plant', 29, 12)                                 # a little greenery, bottom

# Main-floor stations
place('pc', 1, 16, 'obj:terminal')        # terminal kiosk tucked against the left wall (was mid-room)
place('bookshelf', 1, 13, 'obj:memory')   # library, flush to the left wall
place('pc', 1, 18, 'obj:ops')             # 🖥 Server Room — live VPS health
place('plant', 22, 10); place('plant', 22, 16); place('cooler', 22, 18); place('lamp', 12, 16)

# WAR ROOM: conference table + chairs + board + greenery
# BOARDROOM: one connected 3x3 table (cols 29-31, rows 16-18) → button truly CENTERED.
# CEO sits at the HEAD (top, faces down the table); 7 agent chairs down the sides + foot.
place('boardroom_table', 29, 16)                      # single connected table
place('redbutton', 30, 17, 'obj:callmeeting')         # 🔴 dead center of the table
place('headchair', 30, 15)                            # CEO head seat — Brooks walks here on Start
for (c, r) in [(28, 16), (28, 17), (28, 18),          # left side (face right)
               (32, 16), (32, 17), (32, 18),          # right side (face left)
               (30, 19)]:                             # foot (face up)
    if place('chair', c, r): seats += 1
place('whiteboard', 26, 14, 'obj:meetings')        # LEFT board → real (Monologue) work-meeting log
place('whiteboard', 32, 14, 'obj:agentmeetings')   # RIGHT board → AI agent-meeting summaries
place('plant', 26, 19)

# Wall posters on the room walls facing the main floor (row 7 = up on the wall face).
# Posters on the UPPER wall (row 8 = wall band facing the main floor, like the room labels).
# Tool links on the kanban-section wall; band art (Mt. Joy + SRV) evenly spaced on the
# MIDDLE (improver) wall, flanking the doorway at col 17. (Tennessee flag removed.)
place_wall('poster_markets', 3, 8, 'obj:markets')    # 📈 → markets / valuation tool
place_wall('poster_trackers', 8, 8, 'obj:trackers')  # 📊 → Trackers tab
place_wall('poster_mountjoy', 13, 8, 'obj:mountjoy') # 🏔 MOUNT JOY (3 tiles) → Spotify
place_wall('poster_srv', 19, 8)                       # 🎸 Stevie Ray Vaughan (centered on the band wall)
place_wall('poster_bears', 22, 8, 'obj:bears')        # 🐻 Bears banner → Trubisky highlights

# ================= Centered wall signage =================
labels = []
def center_label(text, left, right, row, px, color):
    w_tiles = len(text) * GLYPH_PX * px / 16.0
    start = left + ((right - left + 1) - w_tiles) / 2.0
    labels.append({"text": text, "col": round(start, 2), "row": row, "px": px, "color": color})

def label_above(text, obj_col, obj_w, row, color):
    # center a small px=1 label horizontally over an object of width obj_w tiles
    w_tiles = len(text) * GLYPH_PX * 1 / 16.0
    start = obj_col + (obj_w - w_tiles) / 2.0
    labels.append({"text": text, "col": round(start, 2), "row": row, "px": 1, "color": color})

# Room titles — centered on each room's top wall (px2 fits within a 1-tile wall, no floor spill)
center_label("KANBAN",   1, 10, -0.15, 2, "#7dd3fc")
center_label("IMPROVER", 12, 22, -0.15, 2, "#fbbf24")
center_label("STUDIO",   24, 34, -0.15, 2, "#e9d5ff")
center_label("WAR ROOM", 25, 34, 12.82, 2, "#ef4444")   # nudged up onto the wall
# Station tags — small, centered directly above their object
label_above("TERMINAL", 1, 1, 15.05, "#86efac")    # above the kiosk pc at (1,16)
label_above("LIBRARY",  1, 1, 12.0, "#5eead4")     # above the memory bookshelf at (1,13)
label_above("SERVER",   1, 1, 17.05, "#6ee7b7")    # above the ops kiosk at (1,18)
# (Agent names are baked into the nameplate sprites — no floating labels needed.)
center_label("CEO", 30, 34, 7.82, 2, "#f5c542")     # shifted right, clear of the studio doorway (col 29)

layout = {"version": 1, "cols": COLS, "rows": ROWS, "tiles": tiles,
          "furniture": furniture, "tileColors": tcol, "labels": labels}
assert len(tiles) == COLS * ROWS == len(tcol)
out_dir = os.path.expanduser("~/.pixel-agents"); os.makedirs(out_dir, exist_ok=True)
out = os.path.join(out_dir, "layout.json")
if os.path.exists(out): os.replace(out, out + ".bak")
with open(out, "w") as f: json.dump(layout, f, indent=2)
print(f"Wrote {out}: {COLS}x{ROWS}, {len(furniture)} furniture, ~{seats} seats, {len(labels)} labels")
print("  objs:", [f['uid'] for f in furniture if f['uid'].startswith('obj:')])
