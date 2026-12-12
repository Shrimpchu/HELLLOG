"""Fetch complete Lv 1-300 ranks/XP, weapons, vehicles, and armors from helldivers.wiki.gg for offline bundling."""

import concurrent.futures
import html
import json
import pathlib
import re
import urllib.parse
import urllib.request

ROOT = pathlib.Path(r"C:\Users\mczyc\.gemini\antigravity\scratch\HELLLOG")
ASSETS = ROOT / "public" / "assets"
DATA_DIR = ROOT / "src" / "data"
OFFICIAL_STRINGS = pathlib.Path(
    r"C:\Users\mczyc\.gemini\antigravity\scratch\hd2-bf4-killfeed\reference\official_strings.json"
)

HEADERS = {"User-Agent": "HELLLOG-AssetFetcher/1.0 (https://github.com/Shrimpchu/HELLLOG)"}

SKIP_IMG_SUBSTR = (
    "currency_icon", "armor_ap", "passive_icon", "super_credit", "requisition",
    "medal", "warbond", "sample", "beam.png", "permit.png", "stratagem_arrow",
    "arrow", "check", "star", "helldivers_2_logo", "flag", "difficulty",
    "fallback_icon", "stratagem_icon.svg",
)


def api_get(params: dict) -> dict:
    url = "https://helldivers.wiki.gg/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def strip_tags(s: str) -> str:
    return html.unescape(re.sub(r"<[^>]+>", "", s)).strip()


def slugify(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", s.lower()).strip("_")


def load_official_strings() -> dict:
    if OFFICIAL_STRINGS.exists():
        return json.loads(OFFICIAL_STRINGS.read_text(encoding="utf-8"))
    return {}


def lookup_zh(name: str, off: dict) -> tuple[str, str]:
    key = re.sub(r"[^a-z0-9]+", " ", name.lower()).strip()
    if key in off:
        return off[key].get("zh_cn", name), off[key].get("zh_tw", name)
    # Strip weapon code prefix like "AR-23 "
    stripped = re.sub(r"^[A-Za-z]+(?:/[A-Za-z]+)?-\d+[A-Za-z0-9]*\s+", "", name)
    skey = re.sub(r"[^a-z0-9]+", " ", stripped.lower()).strip()
    if skey in off:
        code = name[: len(name) - len(stripped)].strip()
        cn = off[skey].get("zh_cn", stripped)
        tw = off[skey].get("zh_tw", stripped)
        return (f"{code} {cn}".strip(), f"{code} {tw}".strip())
    return name, name


def resolve_thumb_urls(filenames: list[str], width: int = 256) -> dict[str, str]:
    urls: dict[str, str] = {}
    unique = list(dict.fromkeys(filenames))
    for i in range(0, len(unique), 45):
        batch = unique[i : i + 45]
        titles = "|".join(f"File:{fn}" for fn in batch)
        data = api_get({
            "action": "query",
            "titles": titles,
            "prop": "imageinfo",
            "iiprop": "url",
            "iiurlwidth": str(width),
            "format": "json",
        })
        pages = data.get("query", {}).get("pages", {})
        # Build normalized title map
        norm_map = {n["to"]: n["from"] for n in data.get("query", {}).get("normalized", [])}
        for page in pages.values():
            title = page.get("title", "")
            orig = norm_map.get(title, title)
            fn = orig[5:] if orig.startswith("File:") else orig
            ii = page.get("imageinfo")
            if ii:
                u = ii[0].get("thumburl") or ii[0].get("url")
                if u:
                    urls[fn] = u
                    urls[fn.replace(" ", "_")] = u
    return urls


def download_file(url: str, dest: pathlib.Path) -> bool:
    if dest.exists() and dest.stat().st_size > 200:
        return True
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        raw = urllib.request.urlopen(req, timeout=25).read()
        if len(raw) < 100:
            return False
        dest.write_bytes(raw)
        return True
    except Exception:
        return False


def download_batch(items: list[tuple[str, pathlib.Path]], label: str) -> int:
    ok = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
        futs = {ex.submit(download_file, u, p): p for u, p in items}
        for fut in concurrent.futures.as_completed(futs):
            if fut.result():
                ok += 1
    print(f"[{label}] downloaded {ok}/{len(items)} files")
    return ok


def fetch_ranks(off: dict) -> list[dict]:
    d = api_get({"action": "parse", "page": "Levels", "prop": "text", "format": "json"})
    raw_html = d["parse"]["text"]["*"]

    # Extract table rows from LevelTable
    rows = re.findall(r"<tr[^>]*>(.*?)</tr>", raw_html, re.S)
    levels = []
    icon_files = []
    current_title = "Cadet"
    current_icon = "Level_1_Cadet_Rank_Icon.svg"

    for row in rows:
        cells = re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", row, re.S)
        if len(cells) < 3:
            continue
        lvl_idx = None
        lvl = None
        for idx_c, c in enumerate(cells):
            t = strip_tags(c)
            if t.isdigit() and 1 <= int(t) <= 300:
                lvl_idx = idx_c
                lvl = int(t)
                break
        if lvl is None:
            continue
        nums = []
        for c in cells[lvl_idx + 1 :]:
            t = strip_tags(c).replace(",", "")
            if t.isdigit():
                nums.append(int(t))
        xp_total = nums[0] if nums else 0
        levels.append({
            "level": lvl,
            "title": current_title,
            "xp_total": xp_total,
            "icon_file": current_icon,
        })

    # Deduplicate by level and sort 1..300
    by_lvl = {}
    for item in levels:
        by_lvl[item["level"]] = item
    sorted_levels = [by_lvl[k] for k in sorted(by_lvl.keys()) if 1 <= k <= 300]

    # Also grab all Rank Icon filenames from Template:Rank directly
    tr = api_get({"action": "parse", "page": "Template:Rank", "prop": "wikitext", "format": "json"})
    twt = tr["parse"]["wikitext"]["*"]
    rank_defs = []
    for m in re.finditer(r"\|\s*(\d+)\s*(?:\|\s*[^=\n]+)?=\s*\[\[File:([^|\]]+)", twt):
        rlvl = int(m.group(1))
        rfile = m.group(2).strip().replace(" ", "_")
        if rlvl == 0:
            rlvl = 1
        rtitle = re.sub(r"^Level \d+\s+", "", rfile.replace("_", " "))
        rtitle = re.sub(r"\s*Rank Icon\.svg$", "", rtitle, flags=re.I).strip()
        rank_defs.append((rlvl, rtitle, rfile))
        icon_files.append(rfile)

    rank_defs.sort(key=lambda x: x[0])
    thumb_urls = resolve_thumb_urls(icon_files, width=128)

    dl_tasks = []
    seen_icons = set()
    for _, _, rfile in rank_defs:
        key = rfile.replace(" ", "_")
        if key in seen_icons:
            continue
        seen_icons.add(key)
        u = thumb_urls.get(key) or thumb_urls.get(rfile)
        if u:
            out_name = slugify(key.rsplit(".", 1)[0]) + ".png"
            dl_tasks.append((u, ASSETS / "ranks" / out_name))
    download_batch(dl_tasks, "ranks")

    # Apply exact rank_defs title/icon to each level 1..300
    for item in sorted_levels:
        lvl = item["level"]
        matched = rank_defs[0]
        for rd in rank_defs:
            if lvl >= rd[0]:
                matched = rd
        item["title"] = matched[1]
        zh_cn, zh_tw = lookup_zh(matched[1], off)
        item["zh_cn"] = zh_cn
        item["zh_tw"] = zh_tw
        item["icon"] = f"assets/ranks/{slugify(matched[2].rsplit('.', 1)[0])}.png"
        item.pop("icon_file", None)

    # Compute xp_next
    for idx, item in enumerate(sorted_levels):
        if idx + 1 < len(sorted_levels):
            item["xp_next"] = max(0, sorted_levels[idx + 1]["xp_total"] - item["xp_total"])
        else:
            item["xp_next"] = 0

    (DATA_DIR / "ranks.json").write_text(json.dumps(sorted_levels, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[ranks] saved {len(sorted_levels)} levels (1..{sorted_levels[-1]['level'] if sorted_levels else 0}), {len(rank_defs)} rank icons")
    return sorted_levels


def extract_gallery_items(page: str, kind: str, off: dict) -> tuple[list[dict], list[tuple[str, str]]]:
    d = api_get({"action": "parse", "page": page, "prop": "text", "format": "json"})
    raw_html = d["parse"]["text"]["*"]
    items = []
    seen = set()
    file_reqs = []

    for box in re.findall(r'<li class="gallerybox"[^>]*>(.*?)</li>', raw_html, re.S):
        hm = re.search(r'<a href="/wiki/([^"#?]+)"[^>]*>', box)
        sm = re.search(r'src="([^"]+)"', box)
        if not hm or not sm:
            continue
        name = urllib.parse.unquote(hm.group(1)).replace("_", " ").strip()
        src = sm.group(1)
        parts = urllib.parse.unquote(src.split("?")[0]).split("/")
        img_fn = None
        for p in reversed(parts):
            if p.lower().endswith((".png", ".webp", ".jpg", ".svg")):
                img_fn = re.sub(r"^\d+px-", "", p)
                break
        if not img_fn or any(sk in img_fn.lower() for sk in SKIP_IMG_SUBSTR):
            continue
        if name in seen:
            continue
        seen.add(name)
        zh_cn, zh_tw = lookup_zh(name, off)
        sid = slugify(name)
        items.append({
            "id": sid,
            "name": name,
            "zh_cn": zh_cn,
            "zh_tw": zh_tw,
            "kind": kind,
            "image": f"assets/{kind}/{sid}.png",
            "_file": img_fn,
        })
        file_reqs.append((img_fn, sid))
    return items, file_reqs


def extract_table_items(page: str, kind: str, off: dict) -> tuple[list[dict], list[tuple[str, str]]]:
    d = api_get({"action": "parse", "page": page, "prop": "text", "format": "json"})
    raw_html = d["parse"]["text"]["*"]
    items = []
    seen = set()
    file_reqs = []

    for row in re.findall(r"<tr[^>]*>(.*?)</tr>", raw_html, re.S):
        imgs = re.findall(r'src="([^"]+)"[^>]*alt="([^"]*)"|alt="([^"]*)"[^>]*src="([^"]+)"', row)
        img_fn = None
        for m in imgs:
            src = m[0] or m[3]
            if not src or any(sk in src.lower() for sk in SKIP_IMG_SUBSTR):
                continue
            # Extract File name from thumb URL: .../thumb/x/xy/Filename.png/120px-Filename.png
            parts = urllib.parse.unquote(src.split("?")[0]).split("/")
            cand = None
            for p in reversed(parts):
                if p.lower().endswith((".png", ".webp", ".jpg", ".svg")):
                    cand = re.sub(r"^\d+px-", "", p)
                    break
            if cand and not any(sk in cand.lower() for sk in SKIP_IMG_SUBSTR):
                img_fn = cand
                break
        if not img_fn:
            continue

        # Find first meaningful link text as item name
        name = None
        for lm in re.finditer(r'<a[^>]+title="([^"]+)"[^>]*>([^<]+)</a>', row):
            txt = html.unescape(lm.group(2)).strip()
            if txt and len(txt) >= 3 and not any(sk in txt.lower() for sk in ("edit", "warbond", "super credit", "requisition", "tier")):
                name = txt
                break
        if not name or name in seen:
            continue
        seen.add(name)
        zh_cn, zh_tw = lookup_zh(name, off)
        sid = slugify(name)
        items.append({
            "id": sid,
            "name": name,
            "zh_cn": zh_cn,
            "zh_tw": zh_tw,
            "kind": kind,
            "image": f"assets/{kind}/{sid}.png",
            "_file": img_fn,
        })
        file_reqs.append((img_fn, sid))
    return items, file_reqs


def main() -> None:
    off = load_official_strings()
    fetch_ranks(off)

    weapons, w_reqs = extract_gallery_items("Weapons", "weapons", off)
    stratagems, s_reqs = extract_table_items("Stratagems", "weapons", off)
    armors, a_reqs = extract_table_items("Armor", "armors", off)

    # Separate vehicles (Exosuits, Bastion, Maelstrom, FRV) from stratagems
    vehicles = []
    v_reqs = []
    kept_strats = []
    veh_kw = ("exosuit", "bastion", "maelstrom", "recon vehicle", "frv")
    for it in stratagems:
        if any(k in it["name"].lower() for k in veh_kw):
            it["kind"] = "vehicles"
            it["image"] = f"assets/vehicles/{it['id']}.png"
            vehicles.append(it)
            v_reqs.append((it["_file"], it["id"]))
        else:
            kept_strats.append(it)

    all_weapons = weapons + [it for it in kept_strats if it["id"] not in {w["id"] for w in weapons}]
    all_files = [fn for fn, _ in (w_reqs + s_reqs + a_reqs)]
    thumb_urls = resolve_thumb_urls(all_files, width=256)

    for folder, lst in [("weapons", all_weapons), ("vehicles", vehicles), ("armors", armors)]:
        dl = []
        for it in lst:
            fn = it.pop("_file", "")
            u = thumb_urls.get(fn) or thumb_urls.get(fn.replace(" ", "_"))
            if u:
                dl.append((u, ASSETS / folder / f"{it['id']}.png"))
        download_batch(dl, folder)

    catalog = {
        "weapons": all_weapons,
        "vehicles": vehicles,
        "armors": armors,
    }
    (DATA_DIR / "catalog.json").write_text(json.dumps(catalog, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[catalog] weapons={len(all_weapons)}, vehicles={len(vehicles)}, armors={len(armors)}")


if __name__ == "__main__":
    main()
