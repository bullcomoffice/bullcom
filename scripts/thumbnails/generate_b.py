"""2027年からのブログサムネ（B案：写真＋下の白帯）。

AI（gpt-image-2.6）には写真だけを作らせ、白帯・文字・ロゴはここで重ねる。
文字とロゴの大きさを全記事でそろえるため。

使い方（.env.local を読み込んだ状態で）:
  PYTHONIOENCODING=utf-8 uv run --with openai --with pillow python scripts/thumbnails/generate_b.py [id ...]
  spec-2027.json の {id, photo, l1, l2} を使う。id を省くと全件。写真は raw2027/ にあれば作り直さない。
"""
import sys, json, base64, concurrent.futures as cf
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).parent
DESIGN = Path(r"D:\Data\Projects\Next\design\bullcomjp_blog")
RAW, OUT = DESIGN / "raw2027", DESIGN / "final"
LOGO = DESIGN / "logomoji-3d-cornflower.png"
FONT = r"C:\Windows\Fonts\NotoSansJP-VF.ttf"
MODEL = "gpt-image-2.6-sunburst"

W, H = 1280, 720
BAND = 240            # 下の白帯の高さ
M = 60                # 文字の左右の余白
LOGO_H = 64           # ロゴの高さ（見出しの文字とほぼ同じ）
LOGO_RIGHT, LOGO_BOTTOM = 32, 26
NAVY, BLUE = (11, 31, 75), (58, 111, 216)
SUFFIX = (" Wide composition, main subject centered vertically, natural colors, realistic. "
          "Absolutely no text, letters, numbers, logos or watermarks anywhere.")


def font(size, weight):
    f = ImageFont.truetype(FONT, size)
    f.set_variation_by_axes([weight])
    return f


def fit(d, text, size, weight, maxw, minsize):
    while size > minsize:
        f = font(size, weight)
        if d.textlength(text, font=f) <= maxw:
            return f
        size -= 2
    return font(minsize, weight)


def photo(item):
    raw = RAW / f"{item['id']}.png"
    if not raw.exists():
        from openai import OpenAI
        r = OpenAI().images.generate(model=MODEL, prompt=item["photo"] + SUFFIX,
                                     size="1536x1024", quality="high", n=1)
        raw.write_bytes(base64.b64decode(r.data[0].b64_json))
    return Image.open(raw).convert("RGB")


def compose(item):
    src = photo(item)
    ph = H - BAND
    sw, sh = src.size
    ch = int(sw * ph / W)
    top = max(0, int((sh - ch) * 0.45))
    img = Image.new("RGB", (W, H), "white")
    img.paste(src.crop((0, top, sw, top + ch)).resize((W, ph), Image.LANCZOS), (0, 0))
    d = ImageDraw.Draw(img)
    d.rectangle([0, ph, W, ph + 6], fill=BLUE)
    f1 = fit(d, item["l1"], 72, 900, W - 2 * M, 48)
    d.text((M, ph + 30), item["l1"], font=f1, fill=NAVY)
    logo = Image.open(LOGO).convert("RGBA")
    lw = int(logo.width * LOGO_H / logo.height)
    logo = logo.resize((lw, LOGO_H), Image.LANCZOS)
    f2 = fit(d, item["l2"], 44, 700, W - M - lw - LOGO_RIGHT - 40, 30)
    d.text((M, ph + 30 + f1.size + 26), item["l2"], font=f2, fill=BLUE)
    img.paste(logo, (W - LOGO_RIGHT - lw, H - LOGO_BOTTOM - LOGO_H), logo)
    out = OUT / f"{item['id']}.jpg"
    img.save(out, "JPEG", quality=92)
    return f"{item['id']} l1={f1.size}px l2={f2.size}px"


if __name__ == "__main__":
    RAW.mkdir(parents=True, exist_ok=True)
    items = json.loads((HERE / "spec-2027.json").read_text(encoding="utf-8"))
    if sys.argv[1:]:
        items = [it for it in items if it["id"] in sys.argv[1:]]
    with cf.ThreadPoolExecutor(4) as ex:
        futs = {ex.submit(compose, it): it["id"] for it in items}
        for fu in cf.as_completed(futs):
            try:
                print("OK", fu.result(), flush=True)
            except Exception as e:
                print("NG", futs[fu], e, flush=True)
