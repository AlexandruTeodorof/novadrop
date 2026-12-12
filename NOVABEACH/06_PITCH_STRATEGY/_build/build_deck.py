"""Novadrop pitch deck (HACKSTAGE 2026) -> PPTX.
Usage: python build_deck.py <out.pptx> <repo_dir> <map_png> [production_url]
"""
import sys, io
from pptx import Presentation
from pptx.util import Emu, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR

OUT, REPO, MAP_PNG = sys.argv[1], sys.argv[2], sys.argv[3]
URL = sys.argv[4] if len(sys.argv) > 4 else None

# Brand (app/globals.css)
CARBON = RGBColor(0x0A, 0x0A, 0x0A); GRAPHITE = RGBColor(0x11, 0x11, 0x11)
ECLIPSE = RGBColor(0x14, 0x14, 0x14); METEOR = RGBColor(0x24, 0x24, 0x24)
ASTEROID = RGBColor(0x30, 0x30, 0x30); NOVA = RGBColor(0xFF, 0x5C, 0xA8)
PULSAR = RGBColor(0xFF, 0x85, 0xC2); PURPLE = RGBColor(0xC1, 0xA5, 0xFC)
ICE = RGBColor(0xBC, 0xE7, 0xFF); WHITE = RGBColor(0xFF, 0xFF, 0xFF)
MUTED = RGBColor(0x8C, 0x8C, 0x8C); GOLD = RGBColor(0xDD, 0xBB, 0x63)
SUCCESS = RGBColor(0x74, 0xCA, 0x3B)
F_BLACK, F_SEMI, F_REG = "Archivo Black", "Archivo SemiBold", "Archivo"

LOGO = f"{REPO}/public/brand/novadrop-logo_white-pink_512px.png"
LOGO_TAG = f"{REPO}/public/brand/novadrop-logo-tagline_white-pink.png"
SYMBOL = f"{REPO}/public/brand/novadrop-symbol_gradient.png"

prs = Presentation()
prs.slide_width, prs.slide_height = Emu(12192000), Emu(6858000)
W, H = prs.slide_width, prs.slide_height
BLANK = prs.slide_layouts[6]
IN = 914400
def i(x): return Emu(int(x * IN))


def bg(slide, color=CARBON):
    f = slide.background.fill; f.solid(); f.fore_color.rgb = color


def box(slide, x, y, w, h, fill=None, line=None, shape=MSO_SHAPE.RECTANGLE, radius=None, lw=1.0):
    s = slide.shapes.add_shape(shape, i(x), i(y), i(w), i(h))
    if fill is None: s.fill.background()
    else: s.fill.solid(); s.fill.fore_color.rgb = fill
    if line is None: s.line.fill.background()
    else: s.line.color.rgb = line; s.line.width = Pt(lw)
    if radius is not None and shape == MSO_SHAPE.ROUNDED_RECTANGLE:
        s.adjustments[0] = radius
    s.shadow.inherit = False
    s.text_frame.text = ""
    return s


def text(slide, x, y, w, h, runs, size=18, font=F_REG, color=WHITE, align=PP_ALIGN.LEFT,
         anchor=MSO_ANCHOR.TOP, spacing=None, line=1.0):
    """runs: str | list of paragraphs; paragraph = str | list of (txt, {opts})"""
    tb = slide.shapes.add_textbox(i(x), i(y), i(w), i(h))
    tf = tb.text_frame; tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = anchor
    paras = runs if isinstance(runs, list) else [runs]
    for n, p in enumerate(paras):
        para = tf.paragraphs[0] if n == 0 else tf.add_paragraph()
        para.alignment = align; para.line_spacing = line
        if spacing: para.space_after = Pt(spacing)
        segs = p if isinstance(p, list) else [(p, {})]
        for t, o in segs:
            r = para.add_run(); r.text = t
            r.font.name = o.get("font", font); r.font.size = Pt(o.get("size", size))
            r.font.color.rgb = o.get("color", color)
            r.font.bold = False
    return tb


def footer(slide, n):
    text(slide, 0.6, 7.05, 6, 0.3, "Demo — fictional partners and artists", 10, F_REG, MUTED)
    text(slide, 9.2, 7.05, 3.5, 0.3, f"NOVADROP · HACKSTAGE 2026   {n:02d}", 10, F_SEMI, MUTED, PP_ALIGN.RIGHT)


def kicker(slide, x, y, t, color=NOVA):
    text(slide, x, y, 8, 0.35, t.upper(), 13, F_SEMI, color)


def notes(slide, t):
    slide.notes_slide.notes_text_frame.text = t


def qr(slide, x, y, size):
    """Real QR when URL is known; otherwise a clearly marked placeholder."""
    box(slide, x, y, size, size, WHITE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.06)
    if URL:
        import qrcode
        img = qrcode.make(URL, border=1, box_size=20)
        buf = io.BytesIO(); img.save(buf, "PNG"); buf.seek(0)
        pad = size * 0.06
        slide.shapes.add_picture(buf, i(x + pad), i(y + pad), i(size - 2 * pad), i(size - 2 * pad))
    else:
        b = box(slide, x + 0.12, y + 0.12, size - 0.24, size - 0.24, None, NOVA,
                MSO_SHAPE.ROUNDED_RECTANGLE, 0.05, 2.0)
        b.line.dash_style = 4  # dash
        text(slide, x + 0.2, y, size - 0.4, size, ["QR CODE", [("production URL", {"size": 11, "font": F_REG})]],
             15, F_BLACK, NOVA, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)


def phone(slide, x, y, w=2.55, h=5.2):
    box(slide, x, y, w, h, GRAPHITE, ASTEROID, MSO_SHAPE.ROUNDED_RECTANGLE, 0.12, 1.5)
    box(slide, x + w / 2 - 0.4, y + 0.14, 0.8, 0.1, METEOR, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.5)
    return x + 0.16, y + 0.38, w - 0.32  # content origin + width


def pill(slide, x, y, w, t, fill, color=CARBON, size=10, h=0.3):
    b = box(slide, x, y, w, h, fill, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.5)
    text(slide, x, y, w, h, t, size, F_SEMI, color, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
    return b


# ---------------------------------------------------------------- 1 · Problem + QR
s = prs.slides.add_slide(BLANK); bg(s)
s.shapes.add_picture(LOGO, i(0.6), i(0.5), height=i(0.42))
kicker(s, 0.6, 1.55, "The dead-time problem")
text(s, 0.6, 2.0, 8.0, 2.6, [
    "Your concert is in an hour.",
    [("The pizza place next door is ", {}), ("empty.", {"color": NOVA})],
], 34, F_BLACK, WHITE, line=1.05, spacing=6)
text(s, 0.6, 4.75, 7.4, 0.9, [[("Both lose. ", {"font": F_SEMI, "color": WHITE}),
     ("Fans wander and queue. Partners can’t fill quiet hours fast. The festival can’t reward its most loyal fans.", {})]],
     17, F_REG, MUTED, line=1.15)
qr(s, 9.0, 1.65, 3.0)
text(s, 9.0, 4.8, 3.0, 0.8, [[("Scan now", {"font": F_BLACK, "color": WHITE, "size": 18})],
     [("Pick only ", {}), ("Luna Vey", {"color": PULSAR, "font": F_SEMI})]], 14, F_REG, MUTED, PP_ALIGN.CENTER)
footer(s, 1)
notes(s, "0:00–0:30 · Alex\n“Scan this now while I talk. Pick only Luna Vey.”\n"
         "“Your concert is in an hour. The pizza place next door is empty. Both lose.”")

# ---------------------------------------------------------------- 2 · QR / countdown
s = prs.slides.add_slide(BLANK); bg(s)
kicker(s, 0.6, 0.75, "Join the demo · no install")
text(s, 0.6, 1.2, 6.6, 2.4, ["Scan.", "Keep it open.", [("Pick only ", {}), ("Luna Vey.", {"color": NOVA})]],
     36, F_BLACK, WHITE, line=1.02)
text(s, 0.6, 4.25, 5.6, 1.2, "A mobile web app opened by QR. It counts down to the shows you picked and fills the wait with challenges and live deals nearby.",
     17, F_REG, MUTED, line=1.2)
qr(s, 6.75, 1.35, 3.1)
text(s, 6.75, 4.6, 3.1, 0.4, "Screen on · page open", 13, F_SEMI, MUTED, PP_ALIGN.CENTER)
cx, cy, cw = phone(s, 10.25, 1.0)
text(s, cx, cy + 0.1, cw, 0.25, "NEXT UP", 9, F_SEMI, MUTED)
text(s, cx, cy + 0.35, cw, 0.9, [[("1h 10m", {"size": 28, "font": F_BLACK, "color": WHITE})],
                                 [("until Luna Vey · Main Stage", {"size": 10})]], 10, F_REG, PULSAR)
box(s, cx, cy + 1.45, cw, 0.03, METEOR)
text(s, cx, cy + 1.6, cw, 0.25, "CHALLENGES THAT FIT", 9, F_SEMI, MUTED)
for k, (t, pts) in enumerate([("Copy the Move", "100"), ("Lip-Sync Booth", "50"), ("Dough Toss", "75")]):
    yy = cy + 1.95 + k * 0.62
    box(s, cx, yy, cw, 0.52, ECLIPSE, METEOR, MSO_SHAPE.ROUNDED_RECTANGLE, 0.18)
    text(s, cx + 0.12, yy, cw - 0.8, 0.52, t, 11, F_SEMI, WHITE, anchor=MSO_ANCHOR.MIDDLE)
    text(s, cx + cw - 0.75, yy, 0.65, 0.52, f"+{pts}", 11, F_BLACK, NOVA, PP_ALIGN.RIGHT, MSO_ANCHOR.MIDDLE)
pill(s, cx, cy + 4.0, cw, "LIVE DEALS · 1", NOVA, CARBON, 10, 0.36)
footer(s, 2)
notes(s, "0:30–0:50 · Alex\n“Scan this, keep the page open and the screen on. Pick only Luna Vey.”\n"
         "The feed reads “about 1h 10m until Luna Vey”.")

# ---------------------------------------------------------------- 3 · The loop
s = prs.slides.add_slide(BLANK); bg(s)
kicker(s, 0.6, 0.6, "How it works")
text(s, 0.6, 1.0, 11, 0.9, [[("Dead time becomes ", {}), ("engagement.", {"color": NOVA})]], 36, F_BLACK)
steps = [("01", "Pick shows", "The app counts down to your next one."),
         ("02", "Play a challenge", "At a partner nearby. The partner issues a one-time code."),
         ("03", "Earn points", "Bronze → Silver → Gold, over a season."),
         ("04", "Claim Live Drops", "Limited deals. Higher tiers get exclusive ones."),
         ("05", "Go Gold", "Festival access, like a photo with your artist.")]
cw5, gap = 2.33, 0.12
for k, (n, t, d) in enumerate(steps):
    x = 0.6 + k * (cw5 + gap)
    box(s, x, 2.3, cw5, 2.35, ECLIPSE, METEOR, MSO_SHAPE.ROUNDED_RECTANGLE, 0.08)
    text(s, x + 0.22, 2.5, 1.5, 0.5, n, 22, F_BLACK, GOLD if k == 4 else NOVA)
    text(s, x + 0.22, 3.1, cw5 - 0.4, 0.5, t, 16, F_SEMI, WHITE)
    text(s, x + 0.22, 3.55, cw5 - 0.4, 1.0, d, 12, F_REG, MUTED, line=1.15)
roles = [("FANS", "Less waiting, more to do between shows.", PULSAR),
         ("PARTNERS", "Customers right when they need them, and every visit counts.", PURPLE),
         ("FESTIVAL", "Owns the fan graph, the tiers and the drop inventory.", ICE)]
for k, (r, d, c) in enumerate(roles):
    x = 0.6 + k * 4.1
    box(s, x, 5.05, 0.06, 1.25, c)
    text(s, x + 0.25, 5.05, 3.3, 0.3, r, 12, F_SEMI, c)
    text(s, x + 0.25, 5.4, 3.3, 0.9, d, 14, F_REG, WHITE, line=1.15)
footer(s, 3)
notes(s, "Bridge into the live demo (optional, ~10 s): fans, partners and the festival in one loop.")

# ---------------------------------------------------------------- 4 · Venue map
s = prs.slides.add_slide(BLANK); bg(s)
kicker(s, 0.6, 0.6, "The venue · Coastal Boulevard")
text(s, 0.6, 1.0, 4.4, 1.6, [[("Every zone ", {}), ("is a partner.", {"color": NOVA})]], 34, F_BLACK, line=1.05)
text(s, 0.6, 2.65, 4.1, 1.3, "15 zones, from the main stage to the beach club. Partners run challenges and launch drops where fans already are.",
     14, F_REG, MUTED, line=1.2)
legend = [("Z08", "Forno Pizza Lab", "Food District · live drop", NOVA),
          ("Z07", "Dance Dome", "Copy the Move · 100 pts", PURPLE),
          ("Z04", "Main Stage", "Luna Vey · headliner", ICE)]
for k, (z, t, d, c) in enumerate(legend):
    yy = 4.05 + k * 0.82
    pill(s, 0.6, yy + 0.05, 0.62, z, c, CARBON, 10, 0.32)
    text(s, 1.38, yy, 3.4, 0.35, t, 14, F_SEMI, WHITE)
    text(s, 1.38, yy + 0.33, 3.4, 0.3, d, 11, F_REG, MUTED)
mw = 7.0; mh = mw * 1200 / 1560
box(s, 5.15, 0.55, mw + 0.2, mh + 0.2, RGBColor(0xF7, 0xF5, 0xF0), shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.03)
s.shapes.add_picture(MAP_PNG, i(5.25), i(0.65), i(mw), i(mh))
text(s, 5.15, 6.25, mw + 0.2, 0.3, "Conceptual masterplan · fictional festival site · 240 × 180 m", 10, F_REG, MUTED, PP_ALIGN.RIGHT)
footer(s, 4)
notes(s, "Context for the demo: Forno (Z08) launches the drop, Dance Dome (Z07) hosts Copy the Move, Luna Vey plays the Main Stage (Z04).")

# ---------------------------------------------------------------- 5 · Live Drop (demo)
s = prs.slides.add_slide(BLANK); bg(s)
pill(s, 0.6, 0.62, 1.55, "●  LIVE DEMO", NOVA, CARBON, 11, 0.36)
text(s, 0.6, 1.25, 6.4, 1.8, [[("Target fans by ", {}), ("when they’re free,", {"color": NOVA})],
                              "not where they are."], 32, F_BLACK, line=1.05)
text(s, 0.6, 3.35, 6.0, 1.0, "The partner sees the audience size before launching. The drop ends before those fans’ shows start.",
     15, F_REG, MUTED, line=1.2)
facts = [("N", "fans free for 45+ min, right now"), ("N − 3", "spots: scarcity, live"), ("1 code", "= one real, measurable visit")]
for k, (b, d) in enumerate(facts):
    x = 0.6 + k * 2.1
    text(s, x, 4.55, 2.0, 0.6, b, 26, F_BLACK, WHITE)
    text(s, x, 5.15, 1.9, 0.8, d, 12, F_REG, MUTED, line=1.15)
# composer phone
cx, cy, cw = phone(s, 7.35, 0.85)
text(s, cx, cy + 0.08, cw, 0.3, "Forno Pizza Lab", 12, F_SEMI, WHITE)
text(s, cx, cy + 0.38, cw, 0.25, "NEW LIVE DROP", 9, F_SEMI, MUTED)
box(s, cx, cy + 0.7, cw, 0.5, ECLIPSE, PULSAR, MSO_SHAPE.ROUNDED_RECTANGLE, 0.2)
text(s, cx + 0.12, cy + 0.7, cw - 0.2, 0.5, "10% off any order", 12, F_SEMI, WHITE, anchor=MSO_ANCHOR.MIDDLE)
text(s, cx, cy + 1.35, cw, 0.25, "FREE FOR AT LEAST", 9, F_SEMI, MUTED)
for k, m in enumerate(["15+", "30+", "45+", "60+"]):
    on = m == "45+"
    pill(s, cx + k * (cw / 4), cy + 1.62, cw / 4 - 0.06, m, NOVA if on else METEOR, CARBON if on else MUTED, 10, 0.34)
box(s, cx, cy + 2.2, cw, 1.05, ECLIPSE, METEOR, MSO_SHAPE.ROUNDED_RECTANGLE, 0.12)
text(s, cx, cy + 2.27, cw, 0.95, [[("N", {"size": 30, "font": F_BLACK, "color": NOVA})],
                                  [("fans match right now", {"size": 10})]], 10, F_REG, MUTED, PP_ALIGN.CENTER)
text(s, cx, cy + 3.42, cw, 0.3, "45 min · first N − 3 · Bronze+", 10, F_REG, MUTED, PP_ALIGN.CENTER)
pill(s, cx, cy + 3.9, cw, "LAUNCH", NOVA, CARBON, 13, 0.46)
# fan alert phone
cx, cy, cw = phone(s, 10.15, 0.85)
box(s, cx, cy, cw, 4.55, RGBColor(0x2A, 0x10, 0x1E), shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
s.shapes.add_picture(SYMBOL, i(cx + cw / 2 - 0.45), i(cy + 0.3), i(0.9), i(0.9))
text(s, cx, cy + 1.3, cw, 0.3, "LIVE DROP", 10, F_SEMI, PULSAR, PP_ALIGN.CENTER)
text(s, cx + 0.1, cy + 1.6, cw - 0.2, 0.9, "10% off any order", 18, F_BLACK, WHITE, PP_ALIGN.CENTER, line=1.0)
text(s, cx, cy + 2.45, cw, 0.3, "Forno Pizza Lab · Z08", 10, F_REG, MUTED, PP_ALIGN.CENTER)
text(s, cx, cy + 2.85, cw, 0.4, "7 spots left", 14, F_SEMI, NOVA, PP_ALIGN.CENTER)
pill(s, cx + 0.15, cy + 3.5, cw - 0.3, "CLAIM", NOVA, CARBON, 13, 0.46)
footer(s, 5)
notes(s, "0:50–1:20 · Alex mirrors the partner phone (P2)\n“Forno wants customers now. Who’s free for at least 45 minutes? N people in this room.”\n"
         "Read N as late as possible, just before Launch. Spots = N − 3 (min 1). Launch → confirm “Launch to N fans?”\n\n"
         "1:20–2:10 · Judges’ phones (P1)\nPhones buzz, judges claim, spots run out. Redeem one judge’s code on the partner phone; the dashboard ticks.\n"
         "“Every claim is a real visit, measurable.”")

# ---------------------------------------------------------------- 6 · Ana goes Gold (demo)
s = prs.slides.add_slide(BLANK); bg(s)
pill(s, 0.6, 0.62, 1.55, "●  LIVE DEMO", NOVA, CARBON, 11, 0.36)
text(s, 0.6, 1.25, 6.6, 1.8, [[("Loyalty that ", {}), ("money can’t buy.", {"color": GOLD})]], 38, F_BLACK, line=1.05)
text(s, 0.6, 2.85, 6.4, 1.0, "Gold isn’t a bigger discount. It’s festival access, earned over a season.",
     16, F_REG, MUTED, line=1.2)
# progress
text(s, 0.6, 3.95, 6.2, 0.35, [[("Ana", {"font": F_SEMI, "color": WHITE}), ("  ·  3rd visit this season  ·  seeded demo fan", {})]],
     13, F_REG, MUTED)
bar_w = 6.2
box(s, 0.6, 4.25, bar_w, 0.34, METEOR, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.5)
box(s, 0.6, 4.25, bar_w * 0.94, 0.34, PULSAR, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.5)
box(s, 0.6 + bar_w * 0.94 - 0.2, 4.25, bar_w * 0.06 + 0.2, 0.34, GOLD, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.5)
for frac, lbl in [(0, "Bronze 0"), (0.4, "Silver 400"), (1.0, "Gold 1000")]:
    al = PP_ALIGN.RIGHT if frac == 1.0 else PP_ALIGN.LEFT
    xx = 0.6 + bar_w * frac - (1.6 if frac == 1.0 else 0)
    text(s, xx, 4.7, 1.6, 0.3, lbl, 11, F_SEMI, GOLD if frac == 1.0 else MUTED, al)
text(s, 0.6, 5.25, 6.4, 0.5, [[("940", {"color": WHITE, "font": F_BLACK}), ("  +  Copy the Move (100)  →  ", {}),
                              ("1040 · GOLD", {"color": GOLD, "font": F_BLACK})]], 18, F_REG, MUTED)
# phone: Gold unlocked
cx, cy, cw = phone(s, 9.0, 0.85, 2.9, 5.3)
box(s, cx, cy, cw, 4.6, RGBColor(0x1E, 0x19, 0x0C), shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
text(s, cx, cy + 0.35, cw, 0.3, "TIER UP", 11, F_SEMI, GOLD, PP_ALIGN.CENTER)
text(s, cx, cy + 0.7, cw, 0.8, "GOLD", 40, F_BLACK, GOLD, PP_ALIGN.CENTER)
text(s, cx, cy + 1.55, cw, 0.3, "1040 points", 12, F_REG, MUTED, PP_ALIGN.CENTER)
box(s, cx + 0.15, cy + 2.15, cw - 0.3, 1.35, ECLIPSE, GOLD, MSO_SHAPE.ROUNDED_RECTANGLE, 0.1)
text(s, cx + 0.25, cy + 2.27, cw - 0.5, 0.3, "GOLD PERK UNLOCKED", 9, F_SEMI, GOLD, PP_ALIGN.CENTER)
text(s, cx + 0.25, cy + 2.6, cw - 0.5, 0.8, ["Photo with", "Luna Vey"], 16, F_BLACK, WHITE, PP_ALIGN.CENTER, line=1.0)
pill(s, cx + 0.15, cy + 3.8, cw - 0.3, "CLAIM PERK", GOLD, CARBON, 13, 0.46)
footer(s, 6)
notes(s, "2:10–2:50 · Lucian’s phone (Ana), F5 → F6\n“Ana is on her 3rd visit this season.”\n"
         "Alex switches the partner phone to Dance Dome. Lucian does Copy the Move live on stage (~30 s).\n"
         "Alex issues the code (P3), Lucian enters it on Ana’s phone → Gold → “Photo with Luna Vey”.\n"
         "“Gold takes a season. Ana just got there.”")

# ---------------------------------------------------------------- 7 · Why the festival buys it
s = prs.slides.add_slide(BLANK); bg(s)
kicker(s, 0.6, 0.6, "Business model")
text(s, 0.6, 1.0, 11, 0.9, [[("The festival ", {}), ("buys it.", {"color": NOVA})]], 38, F_BLACK)
own = [("Fan graph", "Who came, what they picked, when they’re free."),
       ("Tiers", "A season-long loyalty program it controls."),
       ("Drop inventory", "Every deal and perk across every partner.")]
for k, (t, d) in enumerate(own):
    x = 0.6 + k * 2.55
    box(s, x, 2.15, 2.4, 2.0, ECLIPSE, METEOR, MSO_SHAPE.ROUNDED_RECTANGLE, 0.08)
    text(s, x + 0.22, 2.3, 2.0, 0.3, "OWNS", 10, F_SEMI, NOVA)
    text(s, x + 0.22, 2.62, 2.0, 0.45, t, 17, F_SEMI, WHITE)
    text(s, x + 0.22, 3.12, 2.0, 0.95, d, 12, F_REG, MUTED, line=1.15)
box(s, 8.5, 2.15, 4.23, 2.0, NOVA, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
text(s, 8.75, 2.3, 3.4, 0.3, "REVENUE", 10, F_SEMI, CARBON)
text(s, 8.75, 2.62, 3.4, 1.4, [[("License", {"font": F_BLACK, "size": 20})], [("per venue / season", {})],
                               [("+ fee per drop", {"font": F_BLACK, "size": 20})]], 13, F_REG, CARBON, line=1.05)
text(s, 0.6, 4.6, 11.5, 0.4, "WHY PARTNERS PAY", 12, F_SEMI, PURPLE)
text(s, 0.6, 4.95, 11.5, 1.2, [[("Customers when they need them, ", {"font": F_SEMI, "color": WHITE}),
     ("not ads to everyone. Three drops a day at most, so every drop matters. Every claimed code is a visit they can count.", {})]],
     16, F_REG, MUTED, line=1.2)
footer(s, 7)
notes(s, "2:50–3:15 · Alex\nWhy the festival buys it: it owns the fan graph, tiers and drop inventory.\n"
         "Model: license per venue/season plus a fee per drop.")

# ---------------------------------------------------------------- 8 · Roadmap
s = prs.slides.add_slide(BLANK); bg(s)
kicker(s, 0.6, 0.6, "What’s next")
text(s, 0.6, 1.0, 11, 0.9, [[("From demo ", {}), ("to festival season.", {"color": NOVA})]], 38, F_BLACK)
road = [("Crowd steering", "Drops that pull fans toward quiet zones and away from queues.", ICE),
        ("Push notifications", "In production, drops reach your pocket, not just the open tab.", PULSAR),
        ("Venue app integration", "Plug the engine into the festival’s own app and ticketing.", PURPLE),
        ("AI drop advisor", "Suggests when and what to launch from live crowd density.", GOLD)]
for k, (t, d, c) in enumerate(road):
    x = 0.6 + k * 3.06
    box(s, x, 2.3, 2.95, 3.0, ECLIPSE, METEOR, MSO_SHAPE.ROUNDED_RECTANGLE, 0.07)
    box(s, x + 0.25, 2.55, 0.5, 0.06, c)
    text(s, x + 0.25, 2.8, 2.5, 0.8, t, 18, F_SEMI, WHITE, line=1.05)
    text(s, x + 0.25, 3.65, 2.5, 1.5, d, 13, F_REG, MUTED, line=1.2)
text(s, 0.6, 5.65, 11.5, 0.5, [[("Built in 24 hours at HACKSTAGE 2026 · ", {}),
     ("Next.js · Supabase Realtime · Vercel · Claude Code", {"color": WHITE})]], 13, F_REG, MUTED)
footer(s, 8)
notes(s, "3:15–3:40 · Alex\nRoadmap: crowd steering to quiet zones, push notifications (“in production, drops reach your pocket”), "
         "integration with the venue’s own app, AI drop suggestions.")

# ---------------------------------------------------------------- 9 · Close
s = prs.slides.add_slide(BLANK); bg(s)
s.shapes.add_picture(SYMBOL, i(6.667 - 1.165), i(0.75), i(2.33), i(2.33))
text(s, 0.6, 3.2, 12.13, 1.0, [[("Less waiting. ", {}), ("More living.", {"color": NOVA})]], 50, F_BLACK, WHITE, PP_ALIGN.CENTER)
lg = s.shapes.add_picture(LOGO, 0, i(4.55), height=i(0.4)); lg.left = int(W / 2 - lg.width / 2)
text(s, 0.6, 5.35, 12.13, 0.4, "Alex Teodorof  ·  Lucian", 14, F_SEMI, MUTED, PP_ALIGN.CENTER)
text(s, 0.6, 5.75, 12.13, 0.4, "Live drops and loyalty for festivals · HACKSTAGE 2026, Bucharest", 12, F_REG, MUTED, PP_ALIGN.CENTER)
footer(s, 9)
notes(s, "3:40–4:00 · Alex\n“Less waiting. More living.”\nThen Q&A (3 min): answers in docs/qa-answers.md.")

prs.save(OUT)
print("saved", OUT, "slides:", len(prs.slides._sldIdLst), "QR:", URL or "placeholder")
