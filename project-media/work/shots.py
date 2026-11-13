"""Builds work/shots/index.html: each app screen full-size (1080 x 2326), one per second, for screenshots."""
import os
import shutil
import sys

sys.path.insert(0, os.path.dirname(__file__))
import build as b  # noqa: E402  (also regenerates the video composition, harmlessly)

OUT = os.path.join(os.path.dirname(__file__), 'shots')
os.makedirs(os.path.join(OUT, 'assets', 'fonts'), exist_ok=True)
os.makedirs(os.path.join(OUT, 'assets', 'img'), exist_ok=True)
comp = os.path.join(os.path.dirname(__file__), '..', 'composition', 'assets')
shutil.copy(os.path.join(comp, 'fonts', 'MaterialCommunityIcons.ttf'), os.path.join(OUT, 'assets', 'fonts'))
shutil.copy(os.path.join(comp, 'img', 'splash-logo.png'), os.path.join(OUT, 'assets', 'img'))

ZOOM = 1080 / 404
H = round(870 * ZOOM)


def appearance_screen(p):
    return (f'<div class="layer"><div class="appbar"><span class="t">Appearance</span></div>'
            f'<div class="content" style="padding-top:20px">{b.appearance_card(p, "Dark")}'
            '<div style="color:var(--muted);font-size:12px;line-height:18px;margin:10px 6px 0">With System selected, '
            'MeetTrack switches automatically when your phone changes between light and dark.</div></div></div>')


SHOTS = [
    ('01-launch', 'light', b.intro_screen('s1')),
    ('02-meetings', 'light', b.meetings_screen('s2') + b.tabbar('s2', 'Meetings')),
    ('03-locations', 'light', b.locations_screen('s3') + b.tabbar('s3', 'Locations')),
    ('04-contacts', 'light', b.contacts_screen('s4') + b.tabbar('s4', 'Contacts')),
    ('05-calendar-light', 'light', b.calendar_screen('s5', 'final') + b.tabbar('s5', 'Calendar')),
    ('06-calendar-dark', 'dark', b.calendar_screen('s6', 'final') + b.tabbar('s6', 'Calendar')),
    ('07-meetings-dark', 'dark', b.meetings_screen('s7') + b.tabbar('s7', 'Meetings')),
    ('08-profile-light', 'light', b.profile_screen('s8', appearance='System') + b.tabbar('s8', 'Profile')),
    ('09-profile-dark', 'dark', b.profile_screen('s9') + b.tabbar('s9', 'Profile')),
    ('10-appearance-dark', 'dark', appearance_screen('s10') + b.tabbar('s10', 'Profile')),
]

clips = []
for i, (name, theme, inner) in enumerate(SHOTS):
    clips.append(f'<div id="shot{i}" class="clip {theme}" data-start="{i}" data-duration="1" data-track-index="1" '
                 f'style="position:absolute;inset:0;background:var(--bg)"><div class="screen shot">{b.status_bar()}{inner}</div></div>')

html = f"""<!doctype html>
<html lang="en"><head><meta charset="UTF-8" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>{b.theme_vars('light', b.LIGHT) + b.theme_vars('dark', b.DARK) + b.UI_CSS}
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:1080px; height:{H}px; overflow:hidden; background:#000; }}
#root {{ position:relative; width:1080px; height:{H}px; }}
.screen.shot {{ zoom:{ZOOM:.5f}; border-radius:0; }}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{len(SHOTS)}" data-width="1080" data-height="{H}" data-layout-ignore>
{chr(10).join(clips)}
</div>
<script>const tl = gsap.timeline({{ paused: true }}); tl.set({{}}, {{}}, {len(SHOTS)}); window.__timelines["main"] = tl;</script>
</body></html>
"""
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(html)
print('shots', len(SHOTS), 'height', H, ' '.join(n for n, *_ in SHOTS))
