"""페이지별 공유 이미지(1200x630) 만들기 — data/og.json 을 읽어 assets/img/og/*.jpg 로 저장합니다.
쓰는 법: python3 tools/og.py <Pretendard otf 폴더> [--all]   (없는 그림만 새로 그립니다)"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = sys.argv[1]; ALL = '--all' in sys.argv
font = lambda w, s: ImageFont.truetype(f'{F}/Pretendard-{w}.otf', s)
TEAL, SUN, FIRE, INK, MUTE = '#1E9D97', '#F6CE5F', '#EC6B40', '#1d2b2a', '#5c6b69'
SEC = {'guide': ('운영 가이드', 'char-duo-table', TEAL), 'forms': ('양식 자료실', 'char-stand', FIRE), 'organize': ('행사 운영', 'char-duo-cheer', TEAL), 'for': ('행사 운영', 'char-duo-cheer', TEAL), 'play': ('놀이터', 'char-duo-cheer', FIRE), 'words': ('모임 사전', 'char-hello', TEAL), 'faq': ('자주 묻는 것', 'char-hello', TEAL)}
def wrap(d, t, f, w):
    lines, cur = [], ''
    for word in t.split(' '):
        n = (cur + ' ' + word).strip()
        if d.textlength(n, font=f) <= w or not cur: cur = n
        else: lines.append(cur); cur = word
    return lines + [cur]
def draw(o, path):
    sec, ch, col = SEC.get(o['sec'], ('모임장이 모이는 테이블', 'char-duo-heart', TEAL))
    im = Image.new('RGB', (1200, 630), '#FAFBFA'); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 1200, 14), fill=col); d.ellipse((880, 250, 1320, 690), fill='#EAF5F4'); d.rectangle((0, 614, 1200, 630), fill=SUN)
    c = Image.open(f'{R}/assets/img/{ch}.png').convert('RGBA'); k = min(300 / c.width, 270 / c.height); c = c.resize((int(c.width * k), int(c.height * k)), Image.LANCZOS)
    im.paste(c, (1160 - c.width, 594 - c.height), c)
    lf = font('SemiBold', 28); tw = d.textlength(sec, font=lf)
    d.rounded_rectangle((72, 78, 72 + tw + 44, 132), 27, fill=col); d.text((94, 105), sec, font=lf, fill='#fff', anchor='lm')
    for s in (78, 70, 62, 54):
        f = font('ExtraBold', s); L = wrap(d, o['title'], f, 1040)
        if len(L) <= 2: break
    y = 178
    for l in L: d.text((72, y), l, font=f, fill=INK); y += int(s * 1.28)
    if o['sub']:
        f2 = font('Medium', 34); y += 14
        for l in wrap(d, o['sub'], f2, 780)[:2]: d.text((72, y), l, font=f2, fill=MUTE); y += 48
    e = Image.open(f'{R}/assets/img/emblem.png').convert('RGBA').resize((64, 64), Image.LANCZOS); im.paste(e, (72, 524), e)
    d.text((150, 556), '아웃테이블', font=font('Bold', 32), fill=INK, anchor='lm'); d.text((310, 557), 'outable.life', font=font('Medium', 28), fill=TEAL, anchor='lm')
    im.save(path, quality=86, optimize=True, progressive=True)
os.makedirs(f'{R}/assets/img/og', exist_ok=True); n = 0
for o in json.load(open(f'{R}/data/og.json')):
    p = f"{R}/assets/img/og/{o['id']}.jpg"
    if ALL or not os.path.exists(p): draw(o, p); n += 1
print(n, '장')
