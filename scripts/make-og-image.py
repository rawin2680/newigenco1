#!/usr/bin/env python3
"""
สร้าง og-image.png (1200x630) จาก design token ของไซต์

ทำไมต้องมีสคริปต์: OG image ต้องเป็น PNG/JPG (แพลตฟอร์มส่วนใหญ่ไม่ render SVG)
และเราไม่อยากพึ่งเครื่องมือออกแบบภายนอกสำหรับภาพที่ต้องอัปเดตตาม copy

ต้องมี:  pip install pillow fonttools brotli
รัน:     python3 scripts/make-og-image.py
ผลลัพธ์: public/og-image.png

หมายเหตุ: ฟอนต์ดึงจาก @fontsource ใน node_modules (woff2) แล้วแปลงเป็น ttf ชั่วคราว
         → ต้อง `npm install` ก่อนรันสคริปต์นี้
"""
from __future__ import annotations

import sys
import tempfile
from pathlib import Path

try:
    from PIL import Image, ImageDraw, ImageFont
    from fontTools.ttLib import TTFont
except ImportError:
    sys.exit('ต้องติดตั้งก่อน: pip install pillow fonttools brotli')

ROOT = Path(__file__).resolve().parent.parent
FONT_DIR = ROOT / 'node_modules' / '@fontsource-variable' / 'anuphan' / 'files'
OUT = ROOT / 'public' / 'og-image.png'

W, H = 1200, 630

# design tokens — ต้องตรงกับ app/assets/css/main.css
INK_950 = (17, 17, 18)
INK_800 = (232, 232, 230)
INK_700 = (213, 214, 210)
INK_300 = (69, 85, 108)
INK_50 = (17, 17, 18)
BRAND_300 = (77, 138, 18)
SIGNAL_500 = (182, 255, 0)


def load(subset: str, weight: int, size: int) -> ImageFont.FreeTypeFont:
    """
    แปลง woff2 → ttf ชั่วคราว แล้วโหลดเข้า PIL (PIL อ่าน woff2 ไม่ได้)

    ⚠️ Anuphan เป็น variable font — ไฟล์เดียวครอบทุกน้ำหนัก PIL จึงได้แค่ instance เริ่มต้น
       ตัวหนาบนภาพ OG ใช้ขนาดตัวอักษรเป็นตัวแยกลำดับแทน
    """
    _ = weight
    src = FONT_DIR / f'anuphan-{subset}-wght-normal.woff2'
    if not src.exists():
        sys.exit(f'ไม่พบฟอนต์: {src}\nรัน npm install ก่อน')
    tmp = Path(tempfile.gettempdir()) / f'_plex-{subset}-{weight}.ttf'
    if not tmp.exists():
        f = TTFont(str(src))
        f.flavor = None
        f.save(str(tmp))
    return ImageFont.truetype(str(tmp), size)


def is_thai(ch: str) -> bool:
    return '\u0e00' <= ch <= '\u0e7f'


def draw_mixed(
    d: ImageDraw.ImageDraw,
    xy: tuple[int, int],
    text: str,
    th: ImageFont.FreeTypeFont,
    lat: ImageFont.FreeTypeFont,
    fill: tuple[int, int, int],
) -> None:
    """
    วาดข้อความไทยผสมอังกฤษ/ตัวเลข

    ทำไมต้องมี: subset "thai" ของ fontsource ไม่มี glyph ละตินและตัวเลข
    ถ้าวาดทั้งบรรทัดด้วยฟอนต์เดียวจะได้กล่องว่าง (tofu)
    → ตัดเป็น run ตามสคริปต์ แล้ววาดทีละ run บน baseline เดียวกัน
    """
    x, y = xy
    if not text:
        return

    runs: list[tuple[str, bool]] = []
    buf, cur = text[0], is_thai(text[0])
    for ch in text[1:]:
        t = is_thai(ch)
        # ช่องว่างเกาะไปกับ run ก่อนหน้า ไม่ต้องตัดใหม่
        if t == cur or ch == ' ':
            buf += ch
        else:
            runs.append((buf, cur))
            buf, cur = ch, t
    runs.append((buf, cur))

    for run, thai in runs:
        font = th if thai else lat
        d.text((x, y), run, font=font, fill=fill, anchor='la')
        x += int(font.getlength(run))


def main() -> None:
    img = Image.new('RGB', (W, H), (248, 250, 252))
    d = ImageDraw.Draw(img)

    # เส้นตารางจาง — ให้ล้อกับ .ig-grid-bg บนเว็บ
    for x in range(0, W, 56):
        d.line([(x, 0), (x, H)], fill=INK_800, width=1)
    for y in range(0, H, 56):
        d.line([(0, y), (W, y)], fill=INK_800, width=1)

    th_bold = load('thai', 600, 52)
    th_reg = load('thai', 400, 26)
    lat_head = load('latin', 600, 52)   # ขนาดเท่า th_bold เพื่อให้ baseline ตรงกัน
    lat_chip = load('latin', 400, 26)
    lat_bold = load('latin', 600, 30)
    lat_reg = load('latin', 400, 22)

    pad = 72

    # โลโก้: วงกลมเขียวมะนาว + กรอบเอกสาร (ตรงกับ IgLogo.vue)
    bx, by, bw, bh = pad, pad, 48, 48
    d.ellipse([bx, by, bx + bw, by + bh], fill=SIGNAL_500)
    d.rounded_rectangle([bx + 15, by + 10, bx + 33, by + 38], radius=4, outline=INK_950, width=3)
    d.rectangle([bx + 19, by + 21, bx + 29, by + 27], fill=INK_950)

    d.text((bx + bw + 16, by + 8), 'IGEN', font=lat_bold, fill=INK_50)
    d.text((bx + bw + 16 + int(lat_bold.getlength('IGEN')) + 10, by + 12),
           'Platform AI', font=lat_reg, fill=INK_300)

    # หัวเรื่อง
    y = 250
    for line, color in (
        ('AI Platform ที่องค์กรไว้วางใจ', INK_50),
        ('ควบคุมข้อมูลได้ 100%', BRAND_300),
        ('ไม่รั่วไหลสู่ภายนอก', BRAND_300),
    ):
        draw_mixed(d, (pad, y), line, th_bold, lat_head, color)
        y += 74

    # แถบ trust ล่างสุด
    d.line([(pad, H - 108), (W - pad, H - 108)], fill=INK_700, width=1)
    chips = ['PDPA Compliant', 'On-Premise Available', 'Enterprise SLA']
    x = pad
    for i, chip in enumerate(chips):
        if i:
            d.ellipse([x - 22, H - 71, x - 16, H - 65], fill=SIGNAL_500)
        draw_mixed(d, (x, H - 78), chip, th_reg, lat_chip, INK_300)
        w = sum(
            (th_reg if is_thai(ch) else lat_chip).getlength(ch)
            for ch in chip
        )
        x += int(w) + 44

    OUT.parent.mkdir(parents=True, exist_ok=True)
    img.save(OUT, 'PNG', optimize=True)
    print(f'เขียนแล้ว: {OUT.relative_to(ROOT)}  ({OUT.stat().st_size // 1024} KB)')


if __name__ == '__main__':
    main()
