"""Generates the MeetTrack brag composition (index.html + compositions/*.html).

The phone screens are static HTML recreations of the real React Native screens, using the
exact tokens from src/theme/theme.ts and the MaterialCommunityIcons font the app ships with.
Run: python work/build.py  (from project-media/)
"""
import json
import os

FMT = os.environ.get('FMT', 'landscape')
ROOT = os.path.join(os.path.dirname(__file__), '..', 'composition' if FMT == 'landscape' else 'composition-vertical')
BASS = json.load(open(os.path.join(os.path.dirname(__file__), 'bass.json')))['bass']

ICONS = {
    'account-multiple-outline': 983055, 'map-marker-outline': 985049, 'account-group-outline': 985944,
    'calendar-month-outline': 986648, 'account-circle-outline': 985941, 'chevron-left': 983361,
    'chevron-right': 983362, 'calendar-blank-outline': 985958, 'plus': 984085, 'video-outline': 986076,
    'phone-outline': 986608, 'camera': 983296, 'palette-outline': 986636, 'lock-outline': 983873,
    'format-list-bulleted': 983673, 'cloud-upload-outline': 985982, 'information-outline': 983805,
    'theme-light-dark': 984334, 'white-balance-sunny': 984488, 'weather-night': 984468,
    'radiobox-marked': 984126, 'radiobox-blank': 984125, 'signal-cellular-3': 985278, 'wifi': 984489,
    'battery-80': 983169, 'whatsapp': 984483, 'filter-outline': 983603, 'magnify': 983881,
    'account-arrow-down-outline': 989289,
}


def ic(name, size, color='currentColor', extra=''):
    return f'<i class="mdi" style="font-size:{size}px;color:{color};{extra}">&#{ICONS[name]};</i>'


# ---------------------------------------------------------------- theme tokens (src/theme/theme.ts)
LIGHT = dict(bg='#F7F8FC', surface='#FFFFFF', card='#FFFFFF', cardBorder='transparent', on='#1C1E26',
             muted='#6B7280', faint='#9AA3B5', iconFaint='#C3C9DC', divider='#E9EBF3', primary='#2F5DE3',
             onPrimary='#FFFFFF', pc='#E1E8FC', opc='#102A6B', sc='#D4F1EA', osc='#063A30', chip='#EEF1FB',
             osv='#4A4D5A', success='#0E8F75', successC='#D4F1EA', warning='#DB8A33', warningC='#FBE5CA',
             follow='#6457C6', followC='#E7E4FA', errorC='#FBE2E2', halo1='#EEF2FD', halo2='#E1E8FC',
             subtle='#F2F4FD')
DARK = dict(bg='#101522', surface='#1C2333', card='#1C2333', cardBorder='#2A3346', on='#F1F3F9',
            muted='#8A93A6', faint='#6B7488', iconFaint='#465066', divider='#2A3346', primary='#8DAAFF',
            onPrimary='#0B1A4A', pc='#1F3270', opc='#DCE4FF', sc='#0F3B32', osc='#BFEFE0', chip='#232B3D',
            osv='#AAB3C3', success='#54C9A5', successC='#0F3B32', warning='#F2B766', warningC='#4A3415',
            follow='#A99AF5', followC='#2E2860', errorC='#4D1F24', halo1='#151C2E', halo2='#1A2440',
            subtle='#232B3D')


def theme_vars(cls, t):
    return f'.{cls}{{' + ''.join(f'--{k}:{v};' for k, v in t.items()) + '}'


STATUS = {  # label, fg token, bg token
    'scheduled': ('Scheduled', 'primary', 'pc'),
    'closed': ('Closed', 'success', 'successC'),
    'rescheduled': ('Rescheduled', 'warning', 'warningC'),
    'followup': ('Follow-up', 'follow', 'followC'),
}

# November 2026, Monday-first. 1 Nov is a Sunday -> 6 leading blanks.
DOTS = {3: ['closed'], 5: ['scheduled'], 10: ['rescheduled', 'closed'], 17: ['scheduled'],
        18: ['scheduled', 'followup'], 24: ['followup'], 26: ['scheduled']}
TODAY = 13
MEETINGS_18 = [
    ('video-outline', 'Client review', '10:30 AM · Head office', 'scheduled'),
    ('map-marker-outline', 'Site visit', '03:00 PM · Warehouse', 'followup'),
]

UI_CSS = """
@font-face{font-family:'MDI';src:url('assets/fonts/MaterialCommunityIcons.ttf') format('truetype');}
.mdi{font-family:'MDI';font-style:normal;line-height:1;display:inline-block;}
.phone{position:absolute;width:432px;height:898px;border-radius:64px;background:#0B0E16;padding:14px;
  box-shadow:0 40px 90px rgba(16,21,34,.28),0 0 0 2px #2A3040 inset;}
.screen{position:relative;width:404px;height:870px;border-radius:50px;overflow:hidden;background:var(--bg);
  font-family:Roboto,sans-serif;color:var(--on);}
.layer{position:absolute;inset:0;}
.status{position:absolute;left:0;right:0;top:0;height:34px;display:flex;align-items:center;justify-content:space-between;
  padding:6px 30px 0;font-size:14px;font-weight:500;color:var(--on);z-index:5;}
.status .r{display:flex;gap:5px;align-items:center;}
.appbar{position:absolute;left:0;right:0;top:0;height:98px;padding-top:34px;background:var(--surface);
  border-bottom:1px solid var(--divider);display:flex;align-items:center;padding-left:20px;padding-right:12px;}
.appbar .t{flex:1;font-size:22px;}
.content{position:absolute;left:0;right:0;top:98px;bottom:72px;padding:16px;}
.tabbar{position:absolute;left:0;right:0;bottom:0;height:72px;background:var(--surface);border-top:1px solid var(--divider);
  display:flex;padding-bottom:12px;z-index:4;}
.tab{flex:1;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;
  font-size:11px;color:var(--faint);}
.tab .on{color:var(--primary);}
.tab .stack{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;}
.tab .act{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;gap:3px;color:var(--primary);}
.ripple{position:absolute;width:64px;height:64px;border-radius:32px;background:var(--divider);opacity:0;}
.card{background:var(--card);border:1px solid var(--cardBorder);border-radius:20px;overflow:hidden;}
.mh{display:flex;align-items:center;justify-content:space-between;padding:8px 10px 0;height:50px;color:var(--osv);}
.mh .m{font-size:16px;font-weight:700;color:var(--on);}
.wk{display:flex;padding:2px 8px 4px;}
.wk span{flex:1;text-align:center;font-size:11px;font-weight:700;color:var(--faint);}
.wk span.we{color:var(--muted);}
.grid{display:flex;flex-wrap:wrap;padding:0 8px 10px;}
.cell{width:calc(100%/7);height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;}
.dc{width:34px;height:34px;border-radius:17px;display:flex;align-items:center;justify-content:center;font-size:14px;color:var(--on);position:relative;}
.dc.today{border:1.5px solid var(--primary);color:var(--primary);font-weight:700;}
.sel{position:absolute;left:0;top:0;width:34px;height:34px;border-radius:17px;background:var(--primary);color:var(--onPrimary);
  font-weight:700;display:flex;align-items:center;justify-content:center;font-size:14px;}
.dots{display:flex;gap:3px;height:5px;margin-top:2px;}
.dot{width:5px;height:5px;border-radius:3px;}
.ah{display:flex;align-items:baseline;justify-content:space-between;margin:16px 4px 10px;}
.ah .t{font-size:16px;font-weight:700;}
.ah .t span{font-weight:400;color:var(--muted);}
.ah .c{font-size:12px;color:var(--muted);}
.empty{display:flex;flex-direction:column;align-items:center;padding:22px 16px;}
.empty .x{color:var(--muted);font-size:14px;margin-top:8px;}
.tonal{margin-top:14px;background:var(--sc);color:var(--osc);border-radius:20px;height:40px;padding:0 20px 0 16px;
  display:flex;align-items:center;gap:8px;font-size:14px;font-weight:500;}
.li{display:flex;align-items:center;padding:12px 12px 12px 16px;gap:16px;}
.li .tx{flex:1;min-width:0;}
.li .a{font-size:16px;}
.li .b{font-size:14px;color:var(--muted);margin-top:2px;white-space:nowrap;}
.badge{height:28px;padding:0 10px;border-radius:8px;display:flex;align-items:center;font-size:12px;font-weight:600;}
.hr{height:1px;background:var(--divider);margin-left:56px;}
/* launch intro */
.intro{background:var(--bg);display:flex;align-items:center;justify-content:center;}
.halo{position:absolute;border-radius:50%;}
.intro .cap{position:absolute;left:24px;right:24px;top:50%;margin-top:112px;text-align:center;}
.intro .n{font-size:28px;font-weight:700;color:var(--on);}
.intro .tg{margin-top:6px;font-size:14px;color:var(--muted);line-height:20px;}
.intro .by{margin-top:10px;font-size:10px;letter-spacing:.6px;color:var(--faint);}
/* profile */
.hero{display:flex;flex-direction:column;align-items:center;padding-top:12px;margin-bottom:26px;}
.av{width:96px;height:96px;border-radius:48px;background:var(--pc);color:var(--opc);font-size:40px;display:flex;
  align-items:center;justify-content:center;position:relative;}
.cam{position:absolute;right:0;bottom:0;width:30px;height:30px;border-radius:15px;background:var(--primary);
  border:3px solid var(--bg);display:flex;align-items:center;justify-content:center;}
.pname{margin-top:14px;font-size:24px;font-weight:700;}
.edit{margin-top:4px;color:var(--primary);font-size:14px;font-weight:500;display:flex;align-items:center;}
.gt{color:var(--faint);font-size:11px;font-weight:700;letter-spacing:.8px;margin:0 0 8px 6px;}
.grp{background:var(--card);border:1px solid var(--cardBorder);border-radius:18px;overflow:hidden;margin-bottom:20px;}
.row{display:flex;align-items:center;height:58px;padding:0 12px 0 14px;}
.tile{width:36px;height:36px;border-radius:11px;display:flex;align-items:center;justify-content:center;}
.row .rt{flex:1;margin-left:14px;font-size:16px;}
.row .rd{font-size:12px;color:var(--muted);margin-top:2px;}
.row .rv{color:var(--muted);font-size:14px;margin-right:2px;}
.rdiv{height:1px;background:var(--divider);margin-left:64px;}
.foot{text-align:center;color:var(--faint);font-size:11px;}
/* list screens */
.lc{position:absolute;left:0;right:0;top:98px;bottom:72px;}
.chips{display:flex;gap:8px;padding:12px 16px 6px;overflow:hidden;}
.chipf{height:32px;padding:0 14px;border-radius:8px;display:flex;align-items:center;font-size:14px;white-space:nowrap;
  border:1px solid var(--divider);background:var(--card);color:var(--osv);}
.chipf.on{background:var(--primary);color:var(--onPrimary);border-color:var(--primary);}
.sb{margin:10px 16px;height:52px;border-radius:16px;background:var(--chip);display:flex;align-items:center;gap:14px;
  padding:0 16px;color:var(--osv);font-size:16px;}
.sb span{color:var(--muted);}
.item{background:var(--card);border:1px solid var(--cardBorder);margin:4px 12px;border-radius:14px;display:flex;
  align-items:center;gap:16px;padding:10px 12px 10px 16px;min-height:68px;}
.item .tx{flex:1;min-width:0;}
.item .a{font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.item .b{font-size:14px;color:var(--muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.avt{width:44px;height:44px;border-radius:22px;background:var(--primary);color:var(--onPrimary);display:flex;
  align-items:center;justify-content:center;font-size:20px;margin-left:-4px;}
.tagc{height:28px;padding:0 10px;border-radius:8px;background:var(--chip);color:var(--osv);font-size:12px;display:flex;align-items:center;}
.fab{position:absolute;right:20px;bottom:24px;width:56px;height:56px;border-radius:16px;background:var(--primary);
  color:var(--onPrimary);display:flex;align-items:center;justify-content:center;box-shadow:0 4px 10px rgba(0,0,0,.18);}
"""


def status_bar():
    return (f'<div class="status"><span>9:41</span><span class="r">{ic("signal-cellular-3", 15)}'
            f'{ic("wifi", 15)}{ic("battery-80", 15)}</span></div>')


TABS = [('account-multiple-outline', 'Meetings'), ('map-marker-outline', 'Locations'),
        ('account-group-outline', 'Contacts'), ('calendar-month-outline', 'Calendar'),
        ('account-circle-outline', 'Profile')]


def tabbar(p, active, animate_to=None):
    """Tab bar. `active` is lit; `animate_to` (a label or a list) get active overlays to cross-fade."""
    targets = [animate_to] if isinstance(animate_to, str) else list(animate_to or [])
    out = ['<div class="tabbar">']
    for icon, label in TABS:
        lit = label == active or label in targets
        out.append(f'<div class="tab">')
        if label in targets:
            out.append(f'<div class="ripple" id="{p}-rip-{label}"></div>')
        out.append(f'<div class="stack"><span id="{p}-ico-{label}">{ic(icon, 24)}</span><span>{label}</span>')
        if lit:
            op = 1 if label == active else 0
            out.append(f'<div class="act" id="{p}-act-{label}" style="opacity:{op}">'
                       f'<span id="{p}-aico-{label}">{ic(icon, 24)}</span><span>{label}</span></div>')
        out.append('</div></div>')
    out.append('</div>')
    return ''.join(out)


def badge(status):
    label, fg, bg = STATUS[status]
    return f'<div class="badge" style="background:var(--{bg});color:var(--{fg})">{label}</div>'


def calendar_content(p, selected, show_dots=True, dot_ids=False, sel_overlays=False):
    cells = [None] * 6 + list(range(1, 31))
    while len(cells) % 7:
        cells.append(None)
    g = []
    for d in cells:
        if d is None:
            g.append('<div class="cell"></div>')
            continue
        cls = 'dc today' if d == TODAY else 'dc'
        inner = str(d)
        sel = ''
        if sel_overlays and d in (TODAY, 18):
            op = 1 if d == selected else 0
            sel = f'<div class="sel" id="{p}-sel{d}" style="opacity:{op}">{d}</div>'
        elif d == selected:
            sel = f'<div class="sel">{d}</div>'
        rip = f'<div class="ripple" id="{p}-rip{d}" style="width:44px;height:44px;border-radius:22px"></div>' if sel_overlays and d == 18 else ''
        dots = ''
        if show_dots and d in DOTS:
            ds = ''.join(f'<div class="dot" style="background:var(--{STATUS[s][1]})"></div>' for s in DOTS[d])
            did = f' id="{p}-dots{d}"' if dot_ids else ''
            dots = f'<div class="dots"{did}>{ds}</div>'
        else:
            dots = '<div class="dots"></div>'
        g.append(f'<div class="cell">{rip}<div class="{cls}">{inner}{sel}</div>{dots}</div>')
    return (f'<div class="card"><div class="mh">{ic("chevron-left", 24)}<span class="m">November 2026</span>'
            f'{ic("chevron-right", 24)}</div><div class="wk">'
            + ''.join(f'<span class="{"we" if i >= 5 else ""}">{d}</span>' for i, d in enumerate('MTWTFSS'))
            + '</div><div class="grid">' + ''.join(g) + '</div></div>')


def agenda_empty(p):
    return (f'<div id="{p}-ag-empty"><div class="ah"><div class="t">Today<span>  13 Nov</span></div></div>'
            f'<div class="card"><div class="empty">{ic("calendar-blank-outline", 36, "var(--iconFaint)")}'
            f'<div class="x">Nothing scheduled</div><div class="tonal">{ic("plus", 18)}Schedule a meeting</div>'
            '</div></div></div>')


def agenda_18(p, hidden=False):
    rows = []
    for i, (icon, t, d, s) in enumerate(MEETINGS_18):
        if i:
            rows.append('<div class="hr"></div>')
        rows.append(f'<div class="li">{ic(icon, 24, "var(--osv)")}<div class="tx"><div class="a">{t}</div>'
                    f'<div class="b">{d}</div></div>{badge(s)}</div>')
    st = ' style="opacity:0"' if hidden else ''
    return (f'<div id="{p}-ag-18"{st}><div class="ah"><div class="t">Wednesday<span>  18 Nov</span></div>'
            f'<div class="c">2 meetings</div></div><div class="card">' + ''.join(rows) + '</div></div>')


def calendar_screen(p, state):
    """state: 'anim' (light, animated from empty to 18), 'final' (18 selected)."""
    anim = state == 'anim'
    wa = (f'<span id="{p}-wa" style="opacity:{0 if anim else 1};color:var(--osv)">{ic("whatsapp", 24)}</span>')
    content = calendar_content(p, TODAY if anim else 18, dot_ids=anim, sel_overlays=anim)
    content += (f'<div style="position:relative">{agenda_empty(p)}'
                f'<div style="position:absolute;left:0;right:0;top:0">{agenda_18(p, hidden=True)}</div></div>'
                if anim else agenda_18(p))
    return (f'<div class="layer" id="{p}-cal"><div class="appbar"><span class="t">Calendar</span>{wa}</div>'
            f'<div class="content">{content}</div></div>')


def profile_screen(p, appearance='Dark', row_ids=False):
    def row(i, icon, fg, bg, title, value):
        rid = f' id="{p}-row{i}"' if row_ids else ''
        v = f'<span class="rv">{value}</span>' if value else ''
        return (f'<div class="row"{rid}><div class="tile" style="background:var(--{bg})">{ic(icon, 19, f"var(--{fg})")}</div>'
                f'<span class="rt">{title}</span>{v}{ic("chevron-right", 22, "var(--faint)")}</div>')
    hid = f' id="{p}-hero"' if row_ids else ''
    return (f'<div class="layer" id="{p}-prof"><div class="appbar"><span class="t">Profile</span></div>'
            f'<div class="content" style="padding-top:22px">'
            f'<div class="hero"{hid}><div class="av">A<div class="cam">{ic("camera", 14, "var(--onPrimary)")}</div></div>'
            f'<div class="pname">Anika Rao</div><div class="edit">Edit profile{ic("chevron-right", 16)}</div></div>'
            f'<div class="gt">PREFERENCES</div><div class="grp">'
            + row(0, 'palette-outline', 'follow', 'followC', 'Appearance', appearance) + '<div class="rdiv"></div>'
            + row(1, 'lock-outline', 'success', 'successC', 'App Lock', 'On') + '</div>'
            '<div class="gt">DATA</div><div class="grp">'
            + row(2, 'format-list-bulleted', 'warning', 'warningC', 'Manage lists', '') + '<div class="rdiv"></div>'
            + row(3, 'cloud-upload-outline', 'primary', 'pc', 'Backup &amp; restore', '') + '</div>'
            '<div class="grp">' + row(4, 'information-outline', 'muted', 'chip', 'About MeetTrack', '') + '</div>'
            '<div class="foot">MeetTrack · By Indrajith</div></div></div>')


MEETINGS = [
    ('video-outline', 'Quarterly review', '13 Nov 2026, 10:30 AM · Head office', 'scheduled'),
    ('phone-outline', 'Vendor call', '12 Nov 2026, 04:00 PM', 'closed'),
    ('map-marker-outline', 'Site visit', '10 Nov 2026, 11:00 AM · Warehouse', 'rescheduled'),
    ('video-outline', 'Design sync', '05 Nov 2026, 02:30 PM · Online', 'followup'),
    ('map-marker-outline', 'Client lunch', '03 Nov 2026, 01:00 PM · City Mall', 'closed'),
    ('phone-outline', 'Supplier follow-up', '02 Nov 2026, 09:30 AM', 'followup'),
]
LOCATIONS = [
    ('Head office', 'Office · Ernakulam · Kerala'), ('Warehouse', 'Storage · Aluva · Kerala'),
    ('City Mall', 'Retail · Kochi · Kerala'), ('Tech Park', 'Office · Kakkanad · Kerala'),
    ('Riverside Branch', 'Branch · Thrissur · Kerala'), ('Harbour Depot', 'Storage · Kochi · Kerala'),
]
CONTACTS = [
    ('Priya Menon', 'Manager · Head office', 'Client'), ('Rahul Nair', 'Engineer · Tech Park', ''),
    ('Divya Thomas', 'Director · City Mall', 'Partner'), ('Arjun Das', 'Supervisor · Warehouse', ''),
    ('Meera Pillai', 'Consultant · Riverside Branch', 'Client'), ('Vivek Iyer', 'Accountant · Head office', ''),
]


def list_header(title, action=None):
    a = f'<span style="color:var(--osv)">{ic(action, 24)}</span>' if action else ''
    return f'<div class="appbar"><span class="t">{title}</span>{a}</div>'


def meetings_screen(p):
    chips = ''.join(f'<div class="chipf{" on" if i == 0 else ""}">{l}</div>'
                    for i, l in enumerate(['All', 'Scheduled', 'Closed', 'Rescheduled', 'Follow-up']))
    items = ''.join(f'<div class="item" id="{p}-mi{i}">{ic(icon, 24, "var(--osv)")}<div class="tx"><div class="a">{t}</div>'
                    f'<div class="b">{d}</div></div>{badge(s)}</div>' for i, (icon, t, d, s) in enumerate(MEETINGS))
    return (f'<div class="layer" id="{p}-meet">{list_header("Meetings", "filter-outline")}'
            f'<div class="lc"><div class="chips">{chips}</div><div style="padding-top:6px">{items}</div>'
            f'<div class="fab">{ic("plus", 24)}</div></div></div>')


def locations_screen(p):
    items = ''.join(f'<div class="item" id="{p}-li{i}">{ic("map-marker-outline", 24, "var(--osv)")}<div class="tx">'
                    f'<div class="a">{t}</div><div class="b">{d}</div></div></div>' for i, (t, d) in enumerate(LOCATIONS))
    return (f'<div class="layer" id="{p}-loc">{list_header("Locations")}'
            f'<div class="lc"><div class="sb">{ic("magnify", 22)}<span>Search locations...</span></div>{items}'
            f'<div class="fab">{ic("plus", 24)}</div></div></div>')


def contacts_screen(p):
    def tag(t):
        return f'<div class="tagc">{t}</div>' if t else ''
    items = ''.join(f'<div class="item" id="{p}-ci{i}"><div class="avt">{n[0]}</div><div class="tx"><div class="a">{n}</div>'
                    f'<div class="b">{d}</div></div>{tag(t)}</div>' for i, (n, d, t) in enumerate(CONTACTS))
    return (f'<div class="layer" id="{p}-con">{list_header("Contacts", "account-arrow-down-outline")}'
            f'<div class="lc"><div class="sb">{ic("magnify", 22)}<span>Search contacts...</span></div>{items}'
            f'<div class="fab">{ic("plus", 24)}</div></div></div>')


def intro_screen(p):
    return (f'<div class="layer intro" id="{p}-intro">'
            f'<div class="halo" id="{p}-h1" style="width:264px;height:264px;background:var(--halo1)"></div>'
            f'<div class="halo" id="{p}-h2" style="width:200px;height:200px;background:var(--halo2)"></div>'
            f'<img id="{p}-logo" src="assets/img/splash-logo.png" style="position:absolute;width:200px;height:200px">'
            f'<div class="cap" id="{p}-cap"><div class="n">MeetTrack</div>'
            '<div class="tg">Contacts, locations and meetings, all on your device.</div>'
            f'<div class="by" id="{p}-by">By Indrajith</div></div></div>')


def phone(p, theme, left, top, inner, extra_style='', zoom=1):
    """left/top are on-screen pixels; zoom scales the whole device (CSS zoom also scales offsets)."""
    z = f'zoom:{zoom};' if zoom != 1 else ''
    return (f'<div class="phone {theme}" id="{p}" data-layout-ignore style="left:{left / zoom:.2f}px;top:{top / zoom:.2f}px;{z}{extra_style}">'
            f'<div class="screen">{status_bar()}{inner}</div></div>')


def appearance_card(p, selected):
    opts = [('System', "Match your phone’s setting", 'theme-light-dark'),
            ('Light', 'Always use the light theme', 'white-balance-sunny'),
            ('Dark', 'Always use the dark theme', 'weather-night')]
    rows = []
    for i, (t, d, icon) in enumerate(opts):
        if i:
            rows.append('<div class="rdiv"></div>')
        on = t == selected
        radio = ic('radiobox-marked' if on else 'radiobox-blank', 22, 'var(--primary)' if on else 'var(--faint)')
        rows.append(f'<div class="row" style="height:64px" id="{p}-opt{t}"><div class="tile" style="background:var(--followC)">'
                    f'{ic(icon, 19, "var(--follow)")}</div><div class="rt">{t}<div class="rd">{d}</div></div>{radio}</div>')
    return (f'<div class="screen" style="width:auto;height:auto;border-radius:0;overflow:visible;background:transparent">'
            f'<div class="gt">THEME</div><div class="grp" style="margin:0;position:relative">'
            + ''.join(rows) + '</div></div>')


# ------------------------------------------------------------------------------- timing helpers
BEATS = [1.60, 2.12, 2.65, 3.18, 3.70, 4.23, 4.75, 5.28, 5.80, 6.34, 6.86, 7.38, 7.91, 8.44, 8.96, 9.50,
         10.01, 10.54, 11.06, 11.60, 12.12, 12.65, 13.18, 13.70, 14.22, 14.76, 15.28, 15.81, 16.34, 16.86,
         17.39, 17.91, 18.44, 18.96, 19.49, 20.02, 20.54, 21.07, 21.59, 22.12]


def bass_at(t, window=0.12):
    a, b = int(t * 30), int((t + window) * 30)
    seg = BASS[a:b + 1] or [0]
    return max(seg)


def glow_tweens(sel, start, end, offset=0.0):
    """Build-time audio reactivity: on each beat, the glow's presence follows that beat's bass."""
    out = []
    for bt in BEATS:
        if start <= bt < end:
            v = bass_at(bt)
            local = round(bt - offset, 3)
            out.append(f'tl.to("{sel}",{{opacity:{0.55 + 0.45 * v:.2f},scale:{1 + 0.05 * v:.3f},duration:0.12,ease:"power2.out"}},{local});')
            out.append(f'tl.to("{sel}",{{opacity:0.55,scale:1,duration:0.38,ease:"power2.inOut"}},{local + 0.12:.3f});')
    return '\n'.join(out)


# ------------------------------------------------------------------------------- story scene
PHONE_TOP = 91
P1_LEFT, P2_LEFT = 1044, 404   # phone x (scene 1 right of centre, then left for the demo)
STORY_END = 18.44
TOTAL = 22.3

if FMT == 'landscape':
    W, H = 1920, 1080
    L = dict(pz=1, p1=(P1_LEFT, PHONE_TOP), p2=(P2_LEFT, PHONE_TOP), glow=(174, 90),
             card=(1000, 470, ''), cap=(1000, 780, 'left'), c1=(170, 400, 760), captop=None,
             h=68, sub=32,
             o_light=(836, 130), o_dark_to=(1600 - P2_LEFT - 216, 70), o_scale=0.84, o_glow=(520, 120),
             o_panel='polygon(1420px 0px,1920px 0px,1920px 1080px,1180px 1080px)',
             o_text='left:150px;top:330px;width:660px;', o_align='left', o_name=96, o_tag=32, o_delay=0.0)
else:
    W, H = 1080, 1920
    PZ = 1.22                                   # phone 527 x 1096 on screen
    PL, PT = (1080 - 432 * PZ) / 2, 660
    cx, cy = 540, PT + 898 * PZ / 2             # phone centre on screen
    o_light_c, o_dark_c, o_cy = (292, 1300), (788, 1360), None
    L = dict(pz=PZ, p1=(PL, PT), p2=(PL, PT), glow=(90, cy - 450),
             card=(190, 1140, 'box-shadow:0 30px 80px rgba(16,21,34,.35);border-radius:22px;'),
             cap=(80, 920, 'center'), c1=(80, 330, 920), captop=330,
             h=84, sub=40,
             o_light=(o_light_c[0] - 216, o_light_c[1] - 449),
             o_dark_to=((o_dark_c[0] - cx) / PZ, (o_dark_c[1] - cy) / PZ), o_scale=1.0,
             o_glow=(90, 900),
             o_panel='polygon(560px 860px,1080px 760px,1080px 1920px,500px 1920px)',
             o_text='left:80px;top:170px;width:920px;text-align:center;', o_align='center', o_name=120, o_tag=40,
             o_delay=0.25)

STORY_CSS = theme_vars('light', LIGHT) + theme_vars('dark', DARK) + UI_CSS + """
#root{position:absolute;inset:0;overflow:hidden;font-family:Roboto,sans-serif;}
.stage{position:absolute;inset:0;}
.ground{position:absolute;inset:0;}
.glow{position:absolute;width:900px;height:900px;border-radius:50%;}
.cap{position:absolute;}
.h{font-weight:700;letter-spacing:-1px;line-height:1.05;}
.s{line-height:1.35;margin-top:18px;}
.hl{color:#2F5DE3;}
"""


def story_html():
    light_phone = phone('pl', 'light', *L['p1'],
                        meetings_screen('pl') + locations_screen('pl') + contacts_screen('pl')
                        + calendar_screen('pl', 'anim')
                        + tabbar('pl', 'Meetings', animate_to=['Locations', 'Contacts', 'Calendar'])
                        + intro_screen('pl'), zoom=L['pz'])
    dark_phone = phone('pd', 'dark', *L['p2'],
                       calendar_screen('pd', 'final') + profile_screen('pd', row_ids=True)
                       + tabbar('pd', 'Calendar', animate_to='Profile'), zoom=L['pz'])
    cl, ct, cs = L['card']
    card_l = f'<div class="light" id="apl" data-layout-ignore style="position:absolute;left:{cl}px;top:{ct}px;width:560px"><div style="zoom:1.25;{cs}">{appearance_card("apl", "System")}</div></div>'
    card_d = f'<div class="dark" id="apd" data-layout-ignore style="position:absolute;left:{cl}px;top:{ct}px;width:560px"><div style="zoom:1.25;{cs}">{appearance_card("apd", "Dark")}</div></div>'

    def cap(cid, start, dur, top, head, sub, dark=False):
        ink, muted = ('#F1F3F9', '#AAB3C3') if dark else ('#1C1E26', '#6B7280')
        return (f'<div class="cap clip" id="{cid}" data-start="{start}" data-duration="{dur}" data-track-index="2" '
                f'style="left:{L["cap"][0]}px;top:{L["captop"] or top}px;width:{L["cap"][1]}px;text-align:{L["cap"][2]};color:{ink}">'
                f'<div class="h" id="{cid}h" style="font-size:{L["h"]}px">{head}</div>'
                f'<div class="s" id="{cid}s" style="color:{muted};font-size:{L["sub"]}px">{sub}</div></div>')

    A, AD = '<span class="hl">', '<span style="color:#8DAAFF">'
    caps = '\n  '.join([
        f'<div class="cap clip" id="c1" data-start="0" data-duration="3.45" data-track-index="2" style="left:{L["c1"][0]}px;top:{L["c1"][1]}px;width:{L["c1"][2]}px;text-align:{L["cap"][2]};color:#1C1E26">'
        f'<div class="h" id="c1h" style="font-size:{L["h"]}px">{A}MeetTrack</span></div>'
        f'<div class="s" id="c1s" style="color:#6B7280;font-size:{L["sub"]}px">Track meetings, contacts and locations.</div></div>',
        cap('c2', 3.70, 2.05, 400, f'{A}Meetings</span>', 'Scheduled, closed, follow-up.'),
        cap('c3', 5.80, 2.05, 400, f'{A}Locations</span>', 'Every place you meet.'),
        cap('c4', 7.91, 2.05, 400, f'{A}Contacts</span>', 'Import straight from your phone.'),
        cap('c5', 10.01, 2.55, 330, f'{A}Calendar</span>', 'Dots mark every meeting day.'),
        cap('c6', 12.95, 2.25, 300, f'{AD}Dark</span> mode', 'System, Light or Dark.', dark=True),
        cap('c7', 15.28, 3.1, 400, f'A cleaner {AD}Profile</span>', 'Every setting, one tap away.', dark=True),
    ])

    return f"""<template>
<style>{STORY_CSS}</style>
<div id="root" data-composition-id="story" data-width="{W}" data-height="{H}">
  <div class="stage light" id="st-light">
    <div class="ground" style="background:#F7F8FC"></div>
    <div class="glow" id="glow-l" style="left:{L['glow'][0]}px;top:{L['glow'][1]}px;background:radial-gradient(circle,rgba(47,93,227,.20) 0%,rgba(47,93,227,0) 65%)"></div>
    {light_phone}
    {card_l}
  </div>
  <div class="stage dark" id="st-dark" data-layout-allow-occlusion style="clip-path:polygon({W + 480}px 0px,{W + 480}px 0px,{W + 480}px {H}px,{W + 80}px {H}px)">
    <div class="ground" style="background:#101522"></div>
    <div class="glow" id="glow-d" style="left:{L['glow'][0]}px;top:{L['glow'][1]}px;background:radial-gradient(circle,rgba(141,170,255,.20) 0%,rgba(141,170,255,0) 65%)"></div>
    {dark_phone}
    {card_d}
  </div>
  {caps}
</div>
<script>
const tl = gsap.timeline({{ paused: true }});
const blurIn = (s, t, d = 0.2) => tl.fromTo(s, {{ opacity: 0, filter: "blur(8px)" }}, {{ opacity: 1, filter: "blur(0px)", duration: d, ease: "power4.out" }}, t);
const blurOut = (s, t) => tl.to(s, {{ opacity: 0, filter: "blur(8px)", duration: 0.18, ease: "power2.in" }}, t);
const captionAt = (id, t, out) => {{ blurIn("#" + id + "h", t); blurIn("#" + id + "s", t + 0.15); blurOut("#" + id, out); }};
const rows = (ids, t) => tl.fromTo(ids, {{ opacity: 0, y: 14 }}, {{ opacity: 1, y: 0, duration: 0.45, ease: "expo.out", stagger: 0.05 }}, t);
// The app's own tab switch (MainTabs.tsx): 200ms fade + 14px shift, active icon eases 1 -> 1.12.
const tabSwitch = (p, from, to, fromLayer, toLayer, t) => {{
  tl.fromTo(`#${{p}}-rip-${{to}}`, {{ scale: 0.3, opacity: 0.9 }}, {{ scale: 1.3, opacity: 0, duration: 0.5, ease: "power2.out" }}, t);
  tl.to(`#${{p}}-act-${{from}}`, {{ opacity: 0, duration: 0.2 }}, t);
  tl.to(`#${{p}}-act-${{to}}`, {{ opacity: 1, duration: 0.2 }}, t);
  tl.to(`#${{p}}-aico-${{from}}`, {{ scale: 1, duration: 0.2, ease: "power3.out" }}, t);
  tl.fromTo(`#${{p}}-aico-${{to}}`, {{ scale: 1 }}, {{ scale: 1.12, duration: 0.2, ease: "power3.out" }}, t);
  tl.to(fromLayer, {{ opacity: 0, x: -14, duration: 0.2, ease: "power3.out" }}, t);
  tl.fromTo(toLayer, {{ opacity: 0, x: 14 }}, {{ opacity: 1, x: 0, duration: 0.2, ease: "power3.out" }}, t);
}};

// initial states
tl.set(["#pl-loc", "#pl-con", "#pl-cal", "#pd-prof"], {{ opacity: 0 }}, 0);
tl.set(["#pl-aico-Meetings", "#pd-aico-Calendar"], {{ scale: 1.12 }}, 0);
tl.set(["#pd-hero", "#pd-row0", "#pd-row1", "#pd-row2", "#pd-row3", "#pd-row4"], {{ opacity: 0 }}, 0);
tl.set(["#glow-l", "#glow-d"], {{ opacity: 0.55 }}, 0);

// ---- Launch: the app's own LaunchIntro, timed to the music
tl.fromTo("#pl", {{ y: 40, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.7, ease: "expo.out" }}, 0);
tl.fromTo(["#pl-h1", "#pl-h2"], {{ scale: 0.7, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.7, ease: "power3.out" }}, 0.15);
tl.fromTo("#pl-logo", {{ scale: 1 }}, {{ scale: 1.06, duration: 0.7, ease: "power3.out" }}, 0.15);
tl.fromTo("#pl-cap .n, #pl-cap .tg", {{ opacity: 0, y: 14 }}, {{ opacity: 1, y: 0, duration: 0.5, ease: "power3.out", stagger: 0.12 }}, 0.45);
tl.fromTo("#pl-by", {{ opacity: 0, y: 8 }}, {{ opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }}, 1.60); // beat-locked: 1.60s
blurIn("#c1h", 0.55);
blurIn("#c1s", 0.85);
blurOut("#c1", 3.22);
tl.to("#pl", {{ x: {(L['p2'][0] - L['p1'][0]) / L['pz']:.1f}, duration: 0.6, ease: "power3.inOut" }}, 3.18);
tl.to("#pl-logo", {{ scale: 1.25, duration: 0.32, ease: "power3.in" }}, 3.40);
tl.to("#pl-intro", {{ opacity: 0, duration: 0.32, ease: "power2.in" }}, 3.40);

// ---- Tab tour: Meetings -> Locations -> Contacts -> Calendar (one bar each, taps on the beat)
rows(["#pl-mi0", "#pl-mi1", "#pl-mi2", "#pl-mi3", "#pl-mi4", "#pl-mi5"], 3.62);
captionAt("c2", 3.85, 5.62);
tabSwitch("pl", "Meetings", "Locations", "#pl-meet", "#pl-loc", 5.80);
rows(["#pl-li0", "#pl-li1", "#pl-li2", "#pl-li3", "#pl-li4", "#pl-li5"], 5.86);
captionAt("c3", 5.92, 7.72);
tabSwitch("pl", "Locations", "Contacts", "#pl-loc", "#pl-con", 7.91);
rows(["#pl-ci0", "#pl-ci1", "#pl-ci2", "#pl-ci3", "#pl-ci4", "#pl-ci5"], 7.97);
captionAt("c4", 8.03, 9.82);
tabSwitch("pl", "Contacts", "Calendar", "#pl-con", "#pl-cal", 10.01);
captionAt("c5", 10.12, 12.38);

// ---- Calendar: dots land on half-beats, then a tap on the 18th opens that day
tl.set(["#pl-dots3", "#pl-dots5", "#pl-dots10", "#pl-dots17", "#pl-dots18", "#pl-dots24", "#pl-dots26"], {{ opacity: 0 }}, 0);
// beat-grid: 10.28, 10.54, 10.80, 11.06, 11.32
[["#pl-dots3, #pl-dots5", 10.28], ["#pl-dots10", 10.54], ["#pl-dots17", 10.80], ["#pl-dots18", 11.06], ["#pl-dots24, #pl-dots26", 11.32]]
  .forEach(([sel, t]) => tl.fromTo(sel, {{ scale: 0, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2)" }}, t));
tl.fromTo("#pl-rip18", {{ scale: 0.2, opacity: 0.9 }}, {{ scale: 1.2, opacity: 0, duration: 0.45, ease: "power2.out" }}, 11.60);
tl.to("#pl-sel13", {{ opacity: 0, duration: 0.15 }}, 11.62);
tl.fromTo("#pl-sel18", {{ opacity: 0, scale: 0.6 }}, {{ opacity: 1, scale: 1, duration: 0.3, ease: "power3.out" }}, 11.62);
tl.to("#pl-ag-empty", {{ opacity: 0, duration: 0.15 }}, 11.64);
tl.fromTo("#pl-ag-18", {{ opacity: 0, y: 24 }}, {{ opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }}, 11.72);
tl.to("#pl-wa", {{ opacity: 1, duration: 0.2 }}, 11.72);

// ---- Dark mode: Appearance card, then the whole frame flips (beat-locked 12.65)
tl.fromTo("#apl", {{ opacity: 0, y: 30 }}, {{ opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }}, 12.30);
tl.fromTo("#st-dark", {{ clipPath: "polygon({W + 480}px 0px,{W + 480}px 0px,{W + 480}px {H}px,{W + 80}px {H}px)" }},
  {{ clipPath: "polygon(-20px 0px,{W + 480}px 0px,{W + 480}px {H}px,-420px {H}px)", duration: 0.75, ease: "power2.inOut" }}, 12.65);
captionAt("c6", 13.25, 15.0);
tl.to("#apd", {{ opacity: 0, y: 20, duration: 0.3, ease: "power2.in" }}, 14.95);

// ---- Profile: tap the Profile tab (15.28), the Profile builds row by row
tabSwitch("pd", "Calendar", "Profile", "#pd-cal", "#pd-prof", 15.28);
tl.fromTo("#pd-hero", {{ opacity: 0, y: 12 }}, {{ opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }}, 15.50);
// beat-grid: rows at 15.81, 16.34, 16.86, 17.39, 17.91
[15.81, 16.34, 16.86, 17.39, 17.91].forEach((t, i) =>
  tl.fromTo("#pd-row" + i, {{ opacity: 0, x: 18 }}, {{ opacity: 1, x: 0, duration: 0.4, ease: "expo.out" }}, t));
captionAt("c7", 15.55, 18.2);

// ---- Audio-reactive: the brand glow behind the phone follows the bass on each beat
{glow_tweens("#glow-l", 0, 13.2)}
{glow_tweens("#glow-d", 12.65, STORY_END)}
tl.set({{}}, {{}}, {STORY_END});
window.__timelines["story"] = tl;
</script>
</template>
"""


# ------------------------------------------------------------------------------- outro scene
def outro_html():
    lp = phone('ol', 'light', *L['o_light'], calendar_screen('ol', 'final') + tabbar('ol', 'Calendar'))
    dp = phone('od', 'dark', *L['p2'], profile_screen('od') + tabbar('od', 'Profile'), zoom=L['pz'])
    d = L['o_delay']
    return f"""<template>
<style>{theme_vars('light', LIGHT) + theme_vars('dark', DARK) + UI_CSS}
#root{{position:absolute;inset:0;overflow:hidden;font-family:Roboto,sans-serif;background:#F7F8FC;}}
.panel{{position:absolute;inset:0;background:#101522;}}
.glow{{position:absolute;width:900px;height:900px;border-radius:50%;}}
.otx{{position:absolute;{L['o_text']}}}
</style>
<div id="root" data-composition-id="outro" data-width="{W}" data-height="{H}">
  <div class="glow" id="og" style="left:{L['o_glow'][0]}px;top:{L['o_glow'][1]}px;background:radial-gradient(circle,rgba(47,93,227,.18) 0%,rgba(47,93,227,0) 65%)"></div>
  <div class="panel" id="opanel" data-layout-allow-occlusion style="clip-path:polygon(0px 0px,{W}px 0px,{W}px {H}px,0px {H}px)"></div>
  {lp}
  {dp}
  <div class="otx clip" id="otx" data-start="0" data-duration="{round(TOTAL - STORY_END, 2)}" data-track-index="2">
    <img id="ologo" src="assets/img/splash-logo.png" style="width:120px;height:120px;{'margin-left:-16px' if L['o_align'] == 'left' else ''}">
    <div id="oname" style="font-size:{L['o_name']}px;font-weight:700;letter-spacing:-2px;color:#1C1E26;line-height:1">MeetTrack</div>
    <div id="otag" style="font-size:{L['o_tag']}px;line-height:1.35;color:#4A4D5A;margin-top:18px">Contacts, locations and meetings, all on your device.</div>
    <div id="oby" style="font-size:18px;letter-spacing:1px;color:#6B7280;margin-top:26px">By Indrajith</div>
  </div>
</div>
<script>
const tl = gsap.timeline({{ paused: true }});
// dark recedes into a diagonal panel on the right; the dark Profile phone rides with it
tl.fromTo("#opanel", {{ clipPath: "polygon(0px 0px,{W}px 0px,{W}px {H}px,0px {H}px)" }},
  {{ clipPath: "{L['o_panel']}", duration: 0.8, ease: "power3.inOut" }}, 0);
tl.fromTo("#od", {{ x: 0, y: 0, scale: 1 }}, {{ x: {L['o_dark_to'][0]:.1f}, y: {L['o_dark_to'][1]:.1f}, scale: {L['o_scale'] / L['pz']:.3f}, duration: 0.8, ease: "power3.inOut" }}, 0);
tl.fromTo("#ol", {{ opacity: 0, y: 80, scale: 0.84 }}, {{ opacity: 1, y: 0, scale: {L['o_scale']}, duration: 0.8, ease: "expo.out" }}, 0.25);
tl.fromTo("#ologo", {{ opacity: 0, scale: 0.8 }}, {{ opacity: 1, scale: 1, duration: 0.5, ease: "expo.out" }}, {0.4 + d});
tl.fromTo("#oname", {{ opacity: 0, filter: "blur(8px)" }}, {{ opacity: 1, filter: "blur(0px)", duration: 0.2, ease: "power4.out" }}, {0.53 + d}); // beat 18.44 (+0.25 in vertical, after the panel clears)
tl.fromTo("#otag", {{ opacity: 0, filter: "blur(8px)" }}, {{ opacity: 1, filter: "blur(0px)", duration: 0.2, ease: "power4.out" }}, {0.85 + d});
tl.fromTo("#oby", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4, ease: "power2.out" }}, {1.15 + d});
tl.set("#og", {{ opacity: 0.55 }}, 0);
{glow_tweens("#og", STORY_END, TOTAL, offset=STORY_END)}
tl.set({{}}, {{}}, {round(TOTAL - STORY_END, 2)});
window.__timelines["outro"] = tl;
</script>
</template>
"""


# ------------------------------------------------------------------------------- root + audio
LEN = {'interface/drop_001.ogg': 0.11, 'interface/drop_002.ogg': 0.19, 'interface/drop_003.ogg': 0.19,
       'interface/click_003.ogg': 0.01, 'interface/switch_007.ogg': 0.61, 'impact/impactBell_heavy_000.ogg': 1.48}
SFX = [  # (id, file, start, volume)
    ('sfx-by', 'interface/drop_002.ogg', 1.58, 0.45),
    ('sfx-t1', 'interface/click_003.ogg', 5.79, 0.70),
    ('sfx-t2', 'interface/click_003.ogg', 7.90, 0.70),
    ('sfx-t3', 'interface/click_003.ogg', 10.00, 0.70),
    ('sfx-d1', 'interface/drop_001.ogg', 10.27, 0.28),
    ('sfx-d2', 'interface/drop_002.ogg', 10.53, 0.26),
    ('sfx-d3', 'interface/drop_003.ogg', 10.79, 0.26),
    ('sfx-d4', 'interface/drop_001.ogg', 11.05, 0.26),
    ('sfx-d5', 'interface/drop_002.ogg', 11.31, 0.28),
    ('sfx-t4', 'interface/click_003.ogg', 11.59, 0.70),
    ('sfx-card', 'interface/drop_001.ogg', 12.30, 0.35),
    ('sfx-flip', 'interface/switch_007.ogg', 12.64, 0.60),
    ('sfx-t5', 'interface/click_003.ogg', 15.27, 0.70),
    ('sfx-row1', 'interface/drop_001.ogg', 15.80, 0.22),
    ('sfx-row5', 'interface/drop_003.ogg', 17.90, 0.22),
    ('sfx-bell', 'impact/impactBell_heavy_000.ogg', 18.44, 0.55),
]



def index_html():
    audio = '\n'.join(
        f'      <audio id="{i}" class="clip" data-start="{s}" data-duration="{LEN[f]}" data-track-index="{11 + n}" '
        f'data-volume="{v}" src="assets/sfx/{f}"></audio>'
        for n, (i, f, s, v) in enumerate(SFX))
    return f"""<!doctype html>
<html lang="en" data-composition-variables='[{{"id":"color-ground","type":"color","label":"Background","default":"#F7F8FC"}},{{"id":"color-ink","type":"color","label":"Text","default":"#1C1E26"}},{{"id":"color-accent","type":"color","label":"Accent","default":"#2F5DE3"}},{{"id":"font-display","type":"string","label":"Display font","default":"Roboto"}}]'>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      :root {{ --ground: #F7F8FC; --ink: #1C1E26; --font-display: Roboto; }}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: {W}px; height: {H}px; overflow: hidden; background: var(--ground); }}
      #root {{ position: relative; width: 100%; height: 100%; font-family: var(--font-display); }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="{W}" data-height="{H}">
      <div id="story" data-composition-id="story" data-composition-src="compositions/story.html" data-start="0" data-duration="{STORY_END}" data-track-index="1" data-track-kind="graphics" data-width="{W}" data-height="{H}"></div>
      <div id="outro" data-composition-id="outro" data-composition-src="compositions/outro.html" data-start="{STORY_END}" data-duration="{round(TOTAL - STORY_END, 2)}" data-track-index="1" data-track-kind="graphics" data-width="{W}" data-height="{H}"></div>
      <audio id="bg-music" class="clip" data-start="0" data-duration="{TOTAL}" data-track-index="10" data-volume="0.35" data-fade-in="0.3" data-fade-out="1.4" src="assets/music/happy-beats-business-moves-vol-11-by-ende-dot-app.mp3"></audio>
{audio}
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
"""


os.makedirs(os.path.join(ROOT, 'compositions'), exist_ok=True)
print('format', FMT, W, H, '->', os.path.abspath(ROOT))
open(os.path.join(ROOT, 'compositions', 'story.html'), 'w', encoding='utf-8').write(story_html())
open(os.path.join(ROOT, 'compositions', 'outro.html'), 'w', encoding='utf-8').write(outro_html())
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(index_html())
print('built', [f for f, *_ in [(s[1],) for s in SFX]].__len__(), 'sfx')
