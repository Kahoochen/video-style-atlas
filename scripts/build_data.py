import json
import os
import re
import shutil
from pathlib import Path
from PIL import Image

OUT_DIR = Path(r"C:\Users\Mayn\.gemini\antigravity\scratch\github-video-style-atlas")
ASSETS_DIR = OUT_DIR / "assets"
SKILLS_DIR = Path(r"C:\Users\Mayn\.agents\skills")

os.makedirs(ASSETS_DIR, exist_ok=True)


def copy_asset(src: Path, rel_dst: str) -> str:
    dst = ASSETS_DIR / rel_dst
    dst.parent.mkdir(parents=True, exist_ok=True)
    if src.exists() and (not dst.exists() or dst.stat().st_size != src.stat().st_size):
        shutil.copy2(src, dst)
    return "assets/" + rel_dst.replace("\\", "/")


def extract_colors(text: str):
    colors = re.findall(r"#[0-9a-fA-F]{6}\b", text or "")
    seen = []
    for c in colors:
        cu = c.upper()
        if cu not in seen:
            seen.append(cu)
        if len(seen) >= 4:
            break
    return seen


def clean_md_snippet(text: str, max_len: int = 160) -> str:
    if not text:
        return ""
    lines = []
    for line in text.splitlines():
        s = line.strip()
        if not s or s.startswith("#") or s.startswith("```") or s.startswith("---") or s.startswith("|"):
            continue
        s = re.sub(r"^[-*>\d.]+\s*", "", s)
        s = re.sub(r"\*\*(.*?)\*\*", r"\1", s)
        s = re.sub(r"`(.*?)`", r"\1", s)
        if len(s) >= 8:
            lines.append(s)
        if sum(len(x) for x in lines) >= max_len:
            break
    out = " ".join(lines)
    return (out[:max_len] + "…") if len(out) > max_len else out


entries = []
repos_meta = []

# ==============================================================================
# 0. 我的蒸馏风格 (Personal Distilled Reference Styles)
# ==============================================================================
distilled_path = OUT_DIR / "scripts" / "my_distilled.json"
if distilled_path.exists():
    distilled_items = json.loads(distilled_path.read_text(encoding="utf-8"))
    for item in distilled_items:
        entries.append(item)
    repos_meta.append({
        "id": "my-distilled",
        "name": "我的蒸馏风格",
        "repo": "Personal Distilled",
        "url": "https://www.instagram.com/pablodesign.art/",
        "desc": "从你收藏的爆款参考视频中逐帧蒸馏沉淀的个人高定动效与口播排版配方，均附循环动图预览与可直接复用的完整提示词。",
        "count": len(distilled_items),
        "banner": "",
    })

# ==============================================================================
# 1. Kahoochen/mg-styles-15
# ==============================================================================
mg_dir = SKILLS_DIR / "mg-styles-15"
data_js_text = (mg_dir / "site" / "data.js").read_text(encoding="utf-8")
m = re.search(r"window\.FILMS\s*=\s*(\[.*\]);", data_js_text, re.S)
mg_films = json.loads(m.group(1)) if m else []

mg_count = 0
for film in mg_films:
    slug = film["slug"]
    prompt_path = mg_dir / "prompts" / f"{slug}.md"
    full_prompt = prompt_path.read_text(encoding="utf-8") if prompt_path.exists() else ""
    webp_path = mg_dir / "docs" / "readme" / "films" / f"{slug}.webp"
    preview = copy_asset(webp_path, f"mg-styles-15/{slug}.webp") if webp_path.exists() else ""

    title = " ".join(film.get("name", [])) if isinstance(film.get("name"), list) else str(film.get("name", slug))
    subtitle = film.get("name_en") or film.get("en") or ""
    work_full = (film.get("work") or "").strip()
    accent = film.get("accent") or "#7A4F2B"
    about = film.get("about", "")
    quick = f"请使用「{title}（{subtitle}）」MG 动态设计风格制作视频包装：{about[:90]}"

    entries.append({
        "id": f"mg-styles-15:{slug}",
        "repo": "mg-styles-15",
        "repoName": "MG 动效 15",
        "repoUrl": "https://github.com/Kahoochen/mg-styles-15",
        "sourceUrl": f"https://github.com/Kahoochen/mg-styles-15/blob/main/prompts/{slug}.md",
        "slug": slug,
        "index": f"{film.get('n', 0):02d}",
        "title": title,
        "subtitle": subtitle,
        "category": "MG 动态设计",
        "tags": ["MG 动态设计", f"{film.get('fps', 24)}fps", f"{film.get('w', 1920)}×{film.get('h', 1080)}", "动态预览"],
        "accent": accent,
        "palette": extract_colors(full_prompt) or [accent],
        "description": about,
        "fit": f"示范片《{work_full}》({film.get('dur', 10)}s) · 产品片 / 片头 / 数据动效" if work_full else f"MG 动态设计 / 产品片 / 片头（{film.get('dur', 10)}s 示范）",
        "preview": preview,
        "previewType": "animated" if preview else "none",
        "quickPrompt": quick,
        "fullPrompt": full_prompt or about,
    })
    mg_count += 1

repos_meta.append({
    "id": "mg-styles-15",
    "name": "MG 动效 15",
    "repo": "Kahoochen/mg-styles-15",
    "url": "https://github.com/Kahoochen/mg-styles-15",
    "desc": "15 种 MG 动态设计风格（扁平矢量、等轴 2.5D、线条动画、3D 渲染、HUD、综艺花字等），均附动态预览与完整单提示词。",
    "count": mg_count,
    "banner": "",
})

# ==============================================================================
# 2. Kahoochen/huashu-art-motion
# ==============================================================================
hs_dir = SKILLS_DIR / "huashu-art-motion"
hs_banner = ""
if (hs_dir / "assets" / "全风格总览.jpg").exists():
    hs_banner = copy_asset(hs_dir / "assets" / "全风格总览.jpg", "huashu-art-motion/overview.jpg")

# Build lookup of available evidence/showcase images
hs_evidence = {}
ev_dir = hs_dir / "assets" / "新风格v2_证据"
if ev_dir.exists():
    for f in ev_dir.iterdir():
        if f.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp", ".gif"}:
            hs_evidence[f.stem.lower()] = f
            # also index by numeric prefix
            m_num = re.match(r"^(\d+)", f.stem)
            if m_num:
                hs_evidence[m_num.group(1)] = f

hs_showcase_map = {
    "02_egypt": hs_dir / "assets" / "showcase" / "egypt.gif",
    "09_postimp": hs_dir / "assets" / "showcase" / "clawd-vangogh.gif",
    "28_monet": hs_dir / "assets" / "showcase" / "monet.gif",
    "14_8bit": hs_dir / "assets" / "showcase" / "pixel.gif",
}

# Slice 35 classic tiles from 全风格总览.jpg (exact 6x6 grid of 480x270 tiles)
hs_overview_tiles = {}
hs_overview_path = hs_dir / "assets" / "全风格总览.jpg"
if hs_overview_path.exists():
    hs_grid_slugs = [
        ["01_cave", "02_egypt", "03_greek", "04_roman", "20_dunhuang", "34_shadowpuppet"],
        ["05_gothic", "06_renaissance", "32_rembrandt", "17_ink", "08_impressionism", "29_seurat"],
        ["09_postimp", "19_munch", "10_nouveau", "28_monet", "36_picasso_blue", "18_klimt"],
        ["11_cubism", "12_bauhaus", "22_constructivism", "33_rubberhose", "23_dali", "24_hopper"],
        ["30_matisse", "13_pop", "21_kusama", "27_kirby", "31_haring", "14_8bit"],
        ["25_ghibli", "15_raytrace", "26_vaporwave", "35_shinkai", "16_2026"],
    ]
    hs_y_bands = [(102, 372), (414, 684), (725, 997), (1038, 1308), (1349, 1621), (1662, 1932)]
    hs_x_bands = [(8, 488), (496, 976), (984, 1465), (1472, 1952), (1960, 2440), (2448, 2928)]
    im_hs = Image.open(hs_overview_path).convert("RGB")
    (ASSETS_DIR / "huashu-art-motion").mkdir(parents=True, exist_ok=True)
    for r_idx, row_slugs in enumerate(hs_grid_slugs):
        y0, y1 = hs_y_bands[r_idx]
        for c_idx, tile_slug in enumerate(row_slugs):
            x0, x1 = hs_x_bands[c_idx]
            dst_tile = ASSETS_DIR / "huashu-art-motion" / f"tile_{tile_slug}.jpg"
            if not dst_tile.exists():
                im_hs.crop((x0, y0, x1, y1)).save(dst_tile, quality=88)
            hs_overview_tiles[tile_slug] = f"assets/huashu-art-motion/tile_{tile_slug}.jpg"

hs_count = 0
# 2a. 9 动画语法
grammar_dir = hs_dir / "references" / "动画语法"
for md_file in sorted(grammar_dir.glob("*.md")):
    txt = md_file.read_text(encoding="utf-8")
    slug = md_file.stem
    first_line = txt.splitlines()[0].lstrip("# ").strip() if txt.splitlines() else slug
    parts = first_line.split("·", 1)
    title = parts[1].strip() if len(parts) > 1 else first_line
    # Extract one-line grammar
    m_line = re.search(r"一句话语法：\*\*(.*?)\*\*", txt)
    desc = m_line.group(1) if m_line else clean_md_snippet(txt, 140)
    img_path = hs_dir / "assets" / "动画语法" / f"{slug}_总览.jpg"
    preview = copy_asset(img_path, f"huashu-art-motion/grammar_{slug}.jpg") if img_path.exists() else ""

    entries.append({
        "id": f"huashu-art-motion:{slug}",
        "repo": "huashu-art-motion",
        "repoName": "画术艺术动画",
        "repoUrl": "https://github.com/Kahoochen/huashu-art-motion",
        "sourceUrl": f"https://github.com/Kahoochen/huashu-art-motion/blob/main/references/%E5%8A%A8%E7%94%BB%E8%AF%AD%E6%B3%95/{md_file.name}",
        "slug": slug,
        "index": slug.upper(),
        "title": title,
        "subtitle": f"解说动画语法 · {slug}",
        "category": "解说动画语法",
        "tags": ["解说语法", "口播包装", "结构模板"],
        "accent": "#2E6F5E",
        "palette": extract_colors(txt) or ["#2E6F5E", "#1F2937"],
        "description": desc,
        "fit": "知识科普 / 口播解说 / 财经图表 / 动态排版",
        "preview": preview,
        "previewType": "image" if preview else "none",
        "quickPrompt": f"按「{title}」解说语法编排视频镜头：{desc}",
        "fullPrompt": txt,
    })
    hs_count += 1

# 2b. 57 风格配方
recipe_dir = hs_dir / "references" / "风格配方"
for md_file in sorted(recipe_dir.glob("*.md")):
    txt = md_file.read_text(encoding="utf-8")
    slug = md_file.stem
    first_line = txt.splitlines()[0].lstrip("# ").strip() if txt.splitlines() else slug
    parts = first_line.split("·", 1)
    title = parts[1].strip() if len(parts) > 1 else first_line
    m_num = re.match(r"^(\d+)", slug)
    num_str = m_num.group(1) if m_num else slug

    # Match preview
    preview = ""
    preview_type = "none"
    if slug in hs_showcase_map and hs_showcase_map[slug].exists():
        src = hs_showcase_map[slug]
        preview = copy_asset(src, f"huashu-art-motion/{src.name}")
        preview_type = "animated"
    elif slug.lower() in hs_evidence:
        src = hs_evidence[slug.lower()]
        preview = copy_asset(src, f"huashu-art-motion/{src.name}")
        preview_type = "image"
    elif num_str in hs_evidence:
        src = hs_evidence[num_str]
        preview = copy_asset(src, f"huashu-art-motion/{src.name}")
        preview_type = "image"
    elif slug in hs_overview_tiles:
        preview = hs_overview_tiles[slug]
        preview_type = "image"

    palette = extract_colors(txt)
    accent = palette[0] if palette else "#8C4A32"
    desc = clean_md_snippet(txt, 140)
    is_v2 = int(num_str) >= 37 if num_str.isdigit() else False
    cat = "艺术流派 v2 配方" if is_v2 else "经典艺术画风"

    entries.append({
        "id": f"huashu-art-motion:{slug}",
        "repo": "huashu-art-motion",
        "repoName": "画术艺术动画",
        "repoUrl": "https://github.com/Kahoochen/huashu-art-motion",
        "sourceUrl": f"https://github.com/Kahoochen/huashu-art-motion/blob/main/references/%E9%A3%8E%E6%A0%BC%E9%85%8D%E6%96%B9/{md_file.name}",
        "slug": slug,
        "index": num_str,
        "title": title,
        "subtitle": slug.replace("_", " "),
        "category": cat,
        "tags": ["艺术画风", "纯代码绘制", "动态预览" if preview_type == "animated" else ("含参考图" if preview else "风格配方")],
        "accent": accent,
        "palette": palette or [accent],
        "description": desc,
        "fit": "艺术短片 / 文化科普 / 视觉叙事 / 风格化转场",
        "preview": preview,
        "previewType": preview_type,
        "quickPrompt": f"使用 huashu-art-motion「{title}（{slug}）」艺术风格配方绘制代码动画，保留其笔触材质与色板特征。",
        "fullPrompt": txt,
    })
    hs_count += 1

repos_meta.append({
    "id": "huashu-art-motion",
    "name": "画术艺术动画",
    "repo": "Kahoochen/huashu-art-motion",
    "url": "https://github.com/Kahoochen/huashu-art-motion",
    "desc": "57 种艺术流派纯代码风格配方 + 9 种解说动画语法（3B1B、Vox、Kurzgesagt、白板等），用代码让名画动起来。",
    "count": hs_count,
    "banner": hs_banner,
    "bannerLabel": "查看全风格总览大图",
})

# ==============================================================================
# 3. Kahoochen/lemo-opuscar
# ==============================================================================
lemo_cat_path = OUT_DIR / "scripts" / "lemo_catalog.json"
lemo_imgs_path = OUT_DIR / "scripts" / "lemo_imgs.txt"
lemo_catalog = json.loads(lemo_cat_path.read_text(encoding="utf-8"))
raw_imgs = lemo_imgs_path.read_bytes()
lemo_imgs_txt = raw_imgs.decode("utf-16") if raw_imgs.startswith((b"\xff\xfe", b"\xfe\xff")) else raw_imgs.decode("utf-8", errors="ignore")
lemo_imgs = set(x.strip() for x in lemo_imgs_txt.splitlines() if x.strip())

lemo_count = 0
for item in lemo_catalog:
    slug = item["slug"]
    img_name = f"{slug}_0.jpg"
    preview = f"https://raw.githubusercontent.com/Kahoochen/lemo-opuscar/main/styleboard/img/{img_name}" if img_name in lemo_imgs else ""
    title = item.get("cn") or item.get("en") or slug
    subtitle = item.get("en") or slug
    cat = item.get("cat") or "电影风格"
    uses = item.get("uses") or []
    line_cn = item.get("line_cn") or item.get("line") or ""
    film_cn = item.get("film_cn") or item.get("film") or ""
    dur = item.get("dur", "")
    desc = f"示范片《{film_cn}》（{dur}s）：{line_cn}" if film_cn else line_cn
    fit = " / ".join(uses) if uses else cat

    quick = f"使用 Lemo-Opuscar「{title}（{subtitle}）」电影级代码短片风格制作视频。适用：{fit}。参考基调：{line_cn}"
    full_prompt = (
        f"# {item.get('num', '')} · {title} ({subtitle})\n"
        f"- 分类：{cat} ({item.get('cat_en', '')})\n"
        f"- 示范片：{film_cn} / {item.get('film', '')} ({dur}s)\n"
        f"- 一句话简介：{line_cn}\n"
        f"- English: {item.get('line', '')}\n"
        f"- 适用场景：{fit}\n"
        f"- 完整风格提示词文件：https://github.com/Kahoochen/lemo-opuscar/blob/main/styles/{slug}.md\n"
    )

    entries.append({
        "id": f"lemo-opuscar:{slug}",
        "repo": "lemo-opuscar",
        "repoName": "Lemo-Opuscar 99",
        "repoUrl": "https://github.com/Kahoochen/lemo-opuscar",
        "sourceUrl": f"https://github.com/Kahoochen/lemo-opuscar/blob/main/styles/{slug}.md",
        "slug": slug,
        "index": str(item.get("num", "")).zfill(2),
        "title": title,
        "subtitle": subtitle,
        "category": cat,
        "tags": [cat] + uses[:2],
        "accent": "#9A5B2C",
        "palette": ["#9A5B2C", "#2C2825"],
        "description": desc,
        "fit": fit,
        "preview": preview,
        "previewType": "image" if preview else "none",
        "quickPrompt": quick,
        "fullPrompt": full_prompt,
    })
    lemo_count += 1

repos_meta.append({
    "id": "lemo-opuscar",
    "name": "Lemo-Opuscar 99",
    "repo": "Kahoochen/lemo-opuscar",
    "url": "https://github.com/Kahoochen/lemo-opuscar",
    "desc": "99 套纯代码电影短片风格工具箱（剪辑纪实、油画厚涂、卫星简报、产品拆解、浮世绘等），全系附带样片静帧。",
    "count": lemo_count,
    "banner": "",
})

# ==============================================================================
# 4. Kahoochen/anidoodle
# ==============================================================================
ad_dir = SKILLS_DIR / "anidoodle"
ad_banner = ""
ad_tiles = {}
ad_sheet_path = ad_dir / "assets" / "styles.jpg"
if ad_sheet_path.exists():
    ad_banner = copy_asset(ad_sheet_path, "anidoodle/styles-overview.jpg")
    ad_grid_ids = [
        ["ranunculus", "colouredPencil", "koi", "scrapbook", "pixelArt", "sumiE", "woodcut", "toyBrick"],
        ["pocketWatch", "brokenColour", "scratchboard", "isometric", "balloon", "paintedOil", "embroidery", "halftone"],
        ["wren", "midCentury", "stipple", "lowPoly", "moonPhases", "charcoalErasure", "rubberHose", "flatVector"],
        ["fox", "paperCraft", "lighthouse", "blueprint", "mellan", "storybook", "folkTale", "dreamGlaze"],
    ]
    im_ad = Image.open(ad_sheet_path).convert("RGB")
    (ASSETS_DIR / "anidoodle").mkdir(parents=True, exist_ok=True)
    cell_w, cell_h = 400, 444
    for r_idx, row_ids in enumerate(ad_grid_ids):
        for c_idx, aid in enumerate(row_ids):
            x0 = c_idx * cell_w + 6
            y0 = r_idx * cell_h + 6
            x1 = (c_idx + 1) * cell_w - 6
            y1 = r_idx * cell_h + 392
            dst_tile = ASSETS_DIR / "anidoodle" / f"{aid}.jpg"
            if not dst_tile.exists():
                im_ad.crop((x0, y0, x1, y1)).save(dst_tile, quality=88)
            ad_tiles[aid] = f"assets/anidoodle/{aid}.jpg"

ad_styles = json.loads((ad_dir / "engine" / "styles.gen.json").read_text(encoding="utf-8"))
family_cn = {
    "dry media": "干画媒介 Dry Media",
    "wet media": "湿画媒介 Wet Media",
    "print & ink": "版画与墨线 Print & Ink",
    "flat & graphic": "扁平与图形 Flat & Graphic",
    "3d & craft": "立体与手工 3D & Craft",
    "screen & digital": "屏幕与数字 Screen & Digital",
}

ad_count = 0
for idx, st in enumerate(ad_styles, 1):
    slug = st["id"]
    name = st.get("name", slug)
    fam = st.get("family", "other")
    cat = family_cn.get(fam, fam)
    medium = st.get("medium", "")
    hero = st.get("hero", "")
    ref_md = ad_dir / "references" / "styles" / f"{slug}.md"
    full_prompt = ref_md.read_text(encoding="utf-8") if ref_md.exists() else f"# {name} ({slug})\n\nFamily: {fam}\nMedium: {medium}\nHero demo: {hero}"
    palette = extract_colors(full_prompt)
    accent = palette[0] if palette else "#5A6B5C"

    entries.append({
        "id": f"anidoodle:{slug}",
        "repo": "anidoodle",
        "repoName": "Anidoodle 32",
        "repoUrl": "https://github.com/Kahoochen/anidoodle",
        "sourceUrl": f"https://github.com/Kahoochen/anidoodle/blob/main/references/styles/{slug}.md" if ref_md.exists() else "https://github.com/Kahoochen/anidoodle",
        "slug": slug,
        "index": f"{idx:02d}",
        "title": name,
        "subtitle": f"{slug} · {fam}",
        "category": cat,
        "tags": [fam, "Anidoodle", "确定性渲染"],
        "accent": accent,
        "palette": palette or [accent],
        "description": medium,
        "fit": f"代码插画 / 3D 动效 / 科普短片（示范主题：{hero}）" if hero else "代码插画 / 循环动效 / 科普短片",
        "preview": ad_tiles.get(slug, ""),
        "previewType": "image" if slug in ad_tiles else "none",
        "quickPrompt": f"使用 Anidoodle「{name}（{slug}）」风格：{medium}",
        "fullPrompt": full_prompt,
    })
    ad_count += 1

repos_meta.append({
    "id": "anidoodle",
    "name": "Anidoodle 32",
    "repo": "Kahoochen/anidoodle",
    "url": "https://github.com/Kahoochen/anidoodle",
    "desc": "32 种确定性代码手绘与动画风格（干/湿媒介、版画、扁平、手作、屏幕），附完整媒介肌理说明与 32 风格总览图。",
    "count": ad_count,
    "banner": ad_banner,
    "bannerLabel": "查看 32 种风格总览 Contact Sheet",
})

# ==============================================================================
# 5. Kahoochen/code-animation-prompts
# ==============================================================================
cap_dir = SKILLS_DIR / "code-animation-prompts"
cap_cat = json.loads((cap_dir / "references" / "catalog.json").read_text(encoding="utf-8"))
series_name_map = {s["id"]: s["name"] for s in cap_cat.get("series", [])}

cap_count = 0
for item in cap_cat.get("entries", []):
    sid = item["id"]
    name = item.get("name", sid)
    series_id = item.get("series", "")
    series_label = series_name_map.get(series_id, series_id)
    category = item.get("category") or series_label
    desc = item.get("description") or ""
    fit = item.get("fit") or ""
    tags = list(dict.fromkeys([series_label] + (item.get("tags") or [])[:3]))

    rel_md = item.get("file") or ""
    md_path = cap_dir / rel_md if rel_md else None
    full_prompt = md_path.read_text(encoding="utf-8") if (md_path and md_path.exists()) else desc

    rel_img = item.get("image") or ""
    img_path = cap_dir / rel_img if rel_img else None
    preview = ""
    if img_path and img_path.exists():
        safe_name = f"{sid}{img_path.suffix.lower()}"
        preview = copy_asset(img_path, f"code-animation-prompts/{safe_name}")

    palette = extract_colors(full_prompt)
    accent = palette[0] if palette else "#6E4726"

    # Extract concise prompt line
    quick = f"【{sid} {name}】{desc}" + (f" 适用场景：{fit}" if fit else "")

    entries.append({
        "id": f"code-animation-prompts:{sid}",
        "repo": "code-animation-prompts",
        "repoName": "代码动画 341",
        "repoUrl": "https://github.com/Kahoochen/code-animation-prompts",
        "sourceUrl": f"https://github.com/Kahoochen/code-animation-prompts",
        "slug": sid,
        "index": sid,
        "title": name,
        "subtitle": f"{series_label} · {category}",
        "category": series_label,
        "tags": tags,
        "accent": accent,
        "palette": palette or [accent],
        "description": desc,
        "fit": fit or category,
        "preview": preview,
        "previewType": "image" if preview else "none",
        "quickPrompt": quick,
        "fullPrompt": full_prompt,
    })
    cap_count += 1

repos_meta.append({
    "id": "code-animation-prompts",
    "name": "代码动画 341",
    "repo": "Kahoochen/code-animation-prompts",
    "url": "https://github.com/Kahoochen/code-animation-prompts",
    "desc": "341 种代码动画风格提示词与 196 张参考静帧（覆盖动态风格、卡通画风、中国风、现成版式、奥斯卡 98 部等 10 大系列）。",
    "count": cap_count,
    "banner": "",
})

# ==============================================================================
# 6. Atlas of Visual Effects (https://atlas.letz.ai/)
# ==============================================================================
letz_path = OUT_DIR / "scripts" / "letz_atlas.json"
if letz_path.exists():
    letz_items = json.loads(letz_path.read_text(encoding="utf-8"))
    letz_count = 0
    for idx, item in enumerate(letz_items, 1):
        slug = item["slug"]
        title = item.get("title") or slug
        kind = item.get("kind") or "historical"
        decade = item.get("decade")
        chapter = item.get("chapter")
        cat = decade if decade else (chapter or "视觉效果专题")
        dating = item.get("dating") or ""
        img_rel = item.get("image") or ""
        preview = f"https://atlas.letz.ai{img_rel}" if img_rel.startswith("/") else img_rel
        page_url = f"https://atlas.letz.ai/effect/{slug}"
        font_info = item.get("font") or ""
        num_str = str(item.get("number") or idx).zfill(3)

        desc = dating if dating else f"{title} ({cat}) — Atlas of Visual Effects"
        quick = f"Visual style reference: {title} ({cat}). {dating}. Apply authentic {title.lower()} optical texture, tonal palette, and period-accurate visual craft."
        full_prompt = (
            f"# {title} ({cat})\n"
            f"- Slug: {slug}\n"
            f"- Type: {kind} · Era/Chapter: {cat}\n"
            f"- Origin / Dating: {dating}\n"
            f"- Typography Pairing: {font_info} ({item.get('fontCategory', '')})\n"
            f"- LetzAI Reference Page: {page_url}\n\n"
            f"## Reusable Prompt\n"
            f"Create visuals in the style of {title} ({cat}): {dating}. "
            f"Emphasize the authentic optical artifacts, surface grain, lighting, and color science characteristic of {title}.\n"
        )

        entries.append({
            "id": f"letz-atlas:{slug}",
            "repo": "letz-atlas",
            "repoName": "影像艺术史 527",
            "repoUrl": "https://atlas.letz.ai/",
            "sourceUrl": page_url,
            "slug": slug,
            "index": num_str,
            "title": title,
            "subtitle": f"{cat} · {kind}",
            "category": cat,
            "tags": [cat, kind, "LetzAI 图鉴"],
            "accent": "#6E4726",
            "palette": ["#6E4726", "#231F1D"],
            "description": desc,
            "fit": f"影像视觉参考 / 时代质感 / 镜头特效（{cat}）",
            "preview": preview,
            "previewType": "image" if preview else "none",
            "quickPrompt": quick,
            "fullPrompt": full_prompt,
        })
        letz_count += 1

    repos_meta.append({
        "id": "letz-atlas",
        "name": "影像艺术史 527",
        "repo": "atlas.letz.ai",
        "url": "https://atlas.letz.ai/",
        "desc": "收录 Atlas of Visual Effects（1820s–2020s）全站 527 种影像与视觉特效图鉴（含 Chronophotography、达盖尔银版法、蓝晒、光学与现代 VFX），全部带视觉预览与原页面直链。",
        "count": letz_count,
        "banner": "",
    })

with_preview = sum(1 for e in entries if e["preview"])
animated_count = sum(1 for e in entries if e["previewType"] == "animated")

summary = {
    "owner": "Kahoochen",
    "total": len(entries),
    "withPreview": with_preview,
    "animatedCount": animated_count,
    "repoCount": len(repos_meta),
    "generatedAt": "2026-12-26",
}

out_js = OUT_DIR / "data.js"
payload = (
    "window.ATLAS_SUMMARY = " + json.dumps(summary, ensure_ascii=False) + ";\n"
    "window.ATLAS_REPOS = " + json.dumps(repos_meta, ensure_ascii=False) + ";\n"
    "window.ATLAS_STYLES = " + json.dumps(entries, ensure_ascii=False) + ";\n"
)
out_js.write_text(payload, encoding="utf-8")

print("DONE!", json.dumps(summary, ensure_ascii=False))
for r in repos_meta:
    r_prev = sum(1 for e in entries if e["repo"] == r["id"] and e["preview"])
    print(f"  - {r['id']}: {r['count']} styles ({r_prev} with preview)")
print(f"data.js size: {out_js.stat().st_size / 1024:.1f} KB")
