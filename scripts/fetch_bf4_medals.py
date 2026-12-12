"""Download the 13 official Battlefield 4 Medals from battlefield.fandom.com."""

import io
import json
import pathlib
import urllib.parse
import urllib.request
from PIL import Image

OUT_DIR = pathlib.Path(r"C:\Users\mczyc\.gemini\antigravity\scratch\HELLLOG\public\assets\medals")
OUT_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Referer": "https://battlefield.fandom.com/",
}

MEDAL_MAP = {
    "anti_tank": ["Anti-Vehicle_Medal.png"],
    "assault_rifle": ["Assault_Rifle_Medal.png"],
    "energy": ["Defibrillator_Medal.png"],
    "dmr": ["DMR_Medal.png"],
    "handgun": ["Handgun_Medal.png"],
    "eagle": ["Jet_Fighter_Medal.png"],
    "support_weapon": ["LMG_Medal.png"],
    "mcom": ["M-COM_Attacker_Medal.png"],
    "mbt": ["Main_Battle_Tank_Medal.png"],
    "melee": ["Melee_Medal.png"],
    "demolition": ["Obliteration.png"],
    "pdw": ["PDW_Medal.png"],
    "shotgun": ["Shotgun_Medal.png"],
}


def api_get(params: dict) -> dict:
    url = "https://battlefield.fandom.com/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def find_all_medal_files() -> dict[str, str]:
    """List BF4_*_Medal* files via allimages API as a fallback map."""
    found: dict[str, str] = {}
    acontinue = None
    while True:
        params = {
            "action": "query",
            "list": "allimages",
            "aiprefix": "BF4",
            "ailimit": "500",
            "format": "json",
        }
        if acontinue:
            params["aicontinue"] = acontinue
        data = api_get(params)
        for img in data.get("query", {}).get("allimages", []):
            name = img.get("name", "")
            if "medal" in name.lower():
                found[name.lower()] = img["url"]
        cont = data.get("continue", {}).get("aicontinue")
        if not cont:
            break
        acontinue = cont
    return found


def resolve_url(candidates: list[str], all_medals: dict[str, str]) -> str | None:
    titles = "|".join(f"File:{c}" for c in candidates)
    data = api_get({
        "action": "query",
        "titles": titles,
        "prop": "imageinfo",
        "iiprop": "url",
        "format": "json",
    })
    for page in data.get("query", {}).get("pages", {}).values():
        ii = page.get("imageinfo")
        if ii and ii[0].get("url"):
            return ii[0]["url"]

    # Fuzzy fallback against allimages
    for c in candidates:
        key = c.replace(" ", "_").lower()
        if key in all_medals:
            return all_medals[key]
        stem = key.rsplit(".", 1)[0]
        for k, u in all_medals.items():
            if stem in k:
                return u
    return None


def main() -> None:
    all_medals = find_all_medal_files()
    print(f"Indexed {len(all_medals)} BF4 medal files on battlefield.fandom.com")

    ok_count = 0
    for ribbon_id, candidates in MEDAL_MAP.items():
        url = resolve_url(candidates, all_medals)
        if not url:
            print(f"[MISS] {ribbon_id}: {candidates[0]}")
            continue
        req = urllib.request.Request(url, headers=HEADERS)
        raw = urllib.request.urlopen(req, timeout=30).read()
        im = Image.open(io.BytesIO(raw)).convert("RGBA")
        out_path = OUT_DIR / f"{ribbon_id}.png"
        im.save(out_path, "PNG")
        ok_count += 1
        print(f"[ OK ] {ribbon_id:15} -> {out_path.name} ({im.size[0]}x{im.size[1]})")

    print(f"Done: {ok_count}/{len(MEDAL_MAP)} medals downloaded.")
    if ok_count < len(MEDAL_MAP):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
