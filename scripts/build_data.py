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
        if s.startswith("文件：") or s.startswith("示范片：") or s.startswith("Module:"):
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


def whitebox_mg_prompt(title: str, subtitle: str, raw_md: str, about: str, palette: list, w: int, h: int, fps: int) -> str:
    # Extract the actual prompt code block if present, strip hardcoded Creative seed story
    m_block = re.search(r"```(?:text|markdown)?\s*\n(.*?)```", raw_md, re.S)
    body = m_block.group(1).strip() if m_block else raw_md.strip()
    # Replace hardcoded Creative seed section with generic slot so original demo plot never leaks
    body = re.sub(
        r"(?is)(Creative\s+seed\s*:?)(.*?)(\n\s*(?:Signature\s+features|Output|Constraints|Visual|Motion|Audio|Sound|Rules|Deliverable|##))",
        r"\1\n- Theme / Subject: {{主题与故事线}}\n- Brand / Copy: {{品牌名与核心文案}}\n- Color Override: {{主配色，留空则沿用风格默认色板}}\n\3",
        body,
    )
    pal_str = ", ".join(palette) if palette else "沿用风格默认色板"
    return (
        f"# 白模动效提示词：{title} ({subtitle})\n\n"
        f"## 填空参数（直接替换即可套用新主题）\n"
        f"- `{{{{主题}}}}`：你的视频主题 / 产品 / 观点\n"
        f"- `{{{{核心文案}}}}`：屏幕上需要出现的标题与关键词\n"
        f"- `{{{{画幅与帧率}}}}`：默认 `{w}×{h} · {fps}fps`（可改为竖屏 `1080×1920`）\n"
        f"- `{{{{时长}}}}`：如 `10–30 秒`\n"
        f"- `{{{{配色方案}}}}`：默认 `{pal_str}`\n\n"
        f"## 核心风格特征（不可删改）\n"
        f"{about}\n\n"
        f"## 通用执行指令（已去原片剧情白模化）\n"
        f"{body}\n"
    )


def whitebox_huashu_grammar(title: str, slug: str, raw_md: str, desc: str) -> str:
    # Remove local demo path lines
    cleaned = re.sub(r"(?m)^>?\s*示范片：.*$", "", raw_md)
    cleaned = re.sub(r"(?m)^#\s+.*$", "", cleaned, count=1).strip()
    return (
        f"# 白模解说动画语法：{title} ({slug})\n\n"
        f"## 填空参数\n"
        f"- `{{{{主题}}}}`：你的科普 / 口播 / 讲解主题\n"
        f"- `{{{{口播脚本}}}}`：需要拆解为镜头的逐字稿或要点列表\n"
        f"- `{{{{核心视觉对象}}}}`：每句对应的图形 / 公式 / 图表 / 卡片\n"
        f"- `{{{{画幅与时长}}}}`：如 `1080×1920` 竖屏或 `1920×1080` 横屏\n\n"
        f"## 一句话语法核心\n"
        f"{desc}\n\n"
        f"## 可复用编排规范（去原片白模）\n"
        f"{cleaned}\n"
    )


def whitebox_huashu_recipe(title: str, slug: str, raw_md: str, palette: list) -> str:
    cleaned = re.sub(r"(?m)^#\s+.*$", "", raw_md, count=1)
    cleaned = re.sub(r"(?m)^文件：.*$", "", cleaned)
    cleaned = cleaned.strip()
    pal_str = ", ".join(palette) if palette else "沿用配方色板"
    return (
        f"# 白模艺术画风配方：{title} ({slug})\n\n"
        f"## 填空参数\n"
        f"- `{{{{画面主体}}}}`：你要用此画风绘制的角色 / 场景 / 物体\n"
        f"- `{{{{动作与运镜}}}}`：主体动态与镜头推进/摇移方式\n"
        f"- `{{{{核心文案}}}}`：可选标题或字幕\n"
        f"- `{{{{色板参考}}}}`：`{pal_str}`\n\n"
        f"## 纯代码渲染与笔触材质白模规范\n"
        f"严格保留以下媒介质感、笔触算法、光照与色板管线，将画面内容替换为 `{{{{画面主体}}}}`：\n\n"
        f"{cleaned}\n"
    )


def whitebox_anidoodle(name: str, slug: str, fam: str, medium: str, raw_md: str, palette: list) -> str:
    cleaned = re.sub(r"(?m)^#\s+.*$", "", raw_md, count=1)
    cleaned = re.sub(r"(?m)^Module:.*$", "", cleaned)
    cleaned = cleaned.strip()
    pal_str = ", ".join(palette) if palette else "沿用该媒介自然色板"
    return (
        f"# 白模代码手绘动画：{name} ({slug})\n\n"
        f"## 填空参数\n"
        f"- `{{{{绘制主体}}}}`：你要表现的主体、角色或场景（替换一切示范素材）\n"
        f"- `{{{{动作与镜头}}}}`：循环动效 / 推拉运镜 / 转场节奏\n"
        f"- `{{{{画幅与时长}}}}`：如 `1080×1920` 或 `1920×1080`，`{{{{时长}}}}` 秒\n"
        f"- `{{{{配色基调}}}}`：`{pal_str}`\n\n"
        f"## 物理媒介与笔触白模规范（{fam}）\n"
        f"- 核心媒介肌理：{medium}\n\n"
        f"{cleaned}\n"
    )


def whitebox_code_anim(sid: str, name: str, series_label: str, category: str, desc: str, fit: str, tags: list, raw_md: str, palette: list) -> str:
    # Keep code reference if present, strip repo-specific folder hints
    cleaned = re.sub(r"(?m)^下面是我们自己写的参考实现：.*$", "参考 Canvas 2D 核心实现骨架（可直接替换其中文案/配色/参数）：", raw_md)
    cleaned = re.sub(r"(?m)^#\s+.*$", "", cleaned, count=1).strip()
    pal_str = ", ".join(palette) if palette else "按主题自定义高对比配色"
    return (
        f"# 白模代码动效：{name} ({sid})\n\n"
        f"## 填空参数\n"
        f"- `{{{{主题}}}}`：你的视频主题\n"
        f"- `{{{{展示文案}}}}`：替换代码中默认的文字 / 标签 / 数据\n"
        f"- `{{{{配色方案}}}}`：`{pal_str}`\n"
        f"- `{{{{画幅与时长}}}}`：默认 `1080×1920` 或 `1920×1080`，按口播节奏控制时长\n\n"
        f"## 视觉与动效白模定义\n"
        f"- 风格归属：{series_label} · {category}\n"
        f"- 核心视觉机制：{desc}\n"
        f"- 适用情绪/场景：{fit or category}\n"
        f"- 关键词：{', '.join(tags)}\n\n"
        f"## 可复用实现参考\n"
        f"{cleaned}\n"
    )


entries = []
repos_meta = []

# ==============================================================================
# 0. 我的蒸馏风格 (Personal Distilled White-Box Skills)
# ==============================================================================
distilled_path = OUT_DIR / "scripts" / "my_distilled.json"
if distilled_path.exists():
    distilled_items = json.loads(distilled_path.read_text(encoding="utf-8"))
    for item in distilled_items:
        entries.append(item)
    repos_meta.append({
        "id": "my-distilled",
        "name": "我的蒸馏风格",
        "repo": "Personal Distilled · 白模库",
        "url": "https://github.com/Kahoochen/video-style-atlas",
        "desc": "从爆款参考视频中逐帧蒸馏并彻底「白模化」的个人高定特效/运镜/转场/花字 Skill，去题材化、带 {{填空参数}} 与循环动图预览。",
        "count": len(distilled_items),
        "banner": "",
    })

# ==============================================================================
# 1. Kahoochen/mg-styles-15 (White-Boxed)
# ==============================================================================
mg_dir = SKILLS_DIR / "mg-styles-15"
data_js_text = (mg_dir / "site" / "data.js").read_text(encoding="utf-8")
m = re.search(r"window\.FILMS\s*=\s*(\[.*\]);", data_js_text, re.S)
mg_films = json.loads(m.group(1)) if m else []

mg_count = 0
for film in mg_films:
    slug = film["slug"]
    prompt_path = mg_dir / "prompts" / f"{slug}.md"
    raw_md = prompt_path.read_text(encoding="utf-8") if prompt_path.exists() else ""
    webp_path = mg_dir / "docs" / "readme" / "films" / f"{slug}.webp"
    preview = copy_asset(webp_path, f"mg-styles-15/{slug}.webp") if webp_path.exists() else ""

    title = " ".join(film.get("name", [])) if isinstance(film.get("name"), list) else str(film.get("name", slug))
    subtitle = film.get("name_en") or film.get("en") or ""
    accent = film.get("accent") or "#7A4F2B"
    about = film.get("about", "")
    palette = extract_colors(raw_md) or [accent]
    w, h, fps = film.get("w", 1920), film.get("h", 1080), film.get("fps", 24)

    quick = f"【白模】用「{title}（{subtitle}）」MG 风格制作 {{{{主题}}}}（文案={{{{核心文案}}}}，画幅={w}×{h}/{fps}fps）：保留核心视觉特征——{about[:82]}"
    full_wb = whitebox_mg_prompt(title, subtitle, raw_md, about, palette, w, h, fps)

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
        "category": "MG 动态设计（白模）",
        "tags": ["白模提示词", "MG 动态设计", f"{fps}fps", "动态预览"],
        "accent": accent,
        "palette": palette,
        "description": about,
        "fit": "MG 动态设计 / 产品片 / 片头 / 数据动效（已去原片剧情白模化）",
        "preview": preview,
        "previewType": "animated" if preview else "none",
        "quickPrompt": quick,
        "fullPrompt": full_wb,
    })
    mg_count += 1

repos_meta.append({
    "id": "mg-styles-15",
    "name": "MG 动效 15",
    "repo": "Kahoochen/mg-styles-15",
    "url": "https://github.com/Kahoochen/mg-styles-15",
    "desc": "15 种 MG 动态设计风格（已全部去原片故事白模化，带 {{填空参数}}、核心风格特征与循环动图预览）。",
    "count": mg_count,
    "banner": "",
})

# ==============================================================================
# 2. Kahoochen/huashu-art-motion (White-Boxed)
# ==============================================================================
hs_dir = SKILLS_DIR / "huashu-art-motion"
hs_banner = ""
if (hs_dir / "assets" / "全风格总览.jpg").exists():
    hs_banner = copy_asset(hs_dir / "assets" / "全风格总览.jpg", "huashu-art-motion/overview.jpg")

hs_evidence = {}
ev_dir = hs_dir / "assets" / "新风格v2_证据"
if ev_dir.exists():
    for f in ev_dir.iterdir():
        if f.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp", ".gif"}:
            hs_evidence[f.stem.lower()] = f
            m_num = re.match(r"^(\d+)", f.stem)
            if m_num:
                hs_evidence[m_num.group(1)] = f

hs_showcase_map = {
    "02_egypt": hs_dir / "assets" / "showcase" / "egypt.gif",
    "09_postimp": hs_dir / "assets" / "showcase" / "clawd-vangogh.gif",
    "28_monet": hs_dir / "assets" / "showcase" / "monet.gif",
    "14_8bit": hs_dir / "assets" / "showcase" / "pixel.gif",
}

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
# 2a. 9 解说动画语法 (White-Boxed)
grammar_dir = hs_dir / "references" / "动画语法"
for md_file in sorted(grammar_dir.glob("*.md")):
    txt = md_file.read_text(encoding="utf-8")
    slug = md_file.stem
    first_line = txt.splitlines()[0].lstrip("# ").strip() if txt.splitlines() else slug
    parts = first_line.split("·", 1)
    title = parts[1].strip() if len(parts) > 1 else first_line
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
        "subtitle": f"解说动画语法白模 · {slug}",
        "category": "解说动画语法（白模）",
        "tags": ["白模提示词", "解说语法", "口播包装", "结构模板"],
        "accent": "#2E6F5E",
        "palette": extract_colors(txt) or ["#2E6F5E", "#1F2937"],
        "description": desc,
        "fit": "知识科普 / 口播解说 / 财经图表 / 动态排版",
        "preview": preview,
        "previewType": "image" if preview else "none",
        "quickPrompt": f"【白模】按「{title}」解说语法编排 {{{{主题/口播脚本}}}}：{desc}",
        "fullPrompt": whitebox_huashu_grammar(title, slug, txt, desc),
    })
    hs_count += 1

# 2b. 57 风格配方 (White-Boxed)
recipe_dir = hs_dir / "references" / "风格配方"
for md_file in sorted(recipe_dir.glob("*.md")):
    txt = md_file.read_text(encoding="utf-8")
    slug = md_file.stem
    first_line = txt.splitlines()[0].lstrip("# ").strip() if txt.splitlines() else slug
    parts = first_line.split("·", 1)
    title = parts[1].strip() if len(parts) > 1 else first_line
    m_num = re.match(r"^(\d+)", slug)
    num_str = m_num.group(1) if m_num else slug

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
    cat = "艺术流派 v2 配方（白模）" if is_v2 else "经典艺术画风（白模）"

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
        "tags": ["白模提示词", "艺术画风", "纯代码绘制", "动态预览" if preview_type == "animated" else ("含参考图" if preview else "风格配方")],
        "accent": accent,
        "palette": palette or [accent],
        "description": desc,
        "fit": "艺术短片 / 文化科普 / 视觉叙事 / 风格化转场",
        "preview": preview,
        "previewType": preview_type,
        "quickPrompt": f"【白模】用「{title}（{slug}）」纯代码艺术画风绘制 {{{{画面主体与动作}}}}：保留其专属笔触材质、光影管线与色板（{', '.join(palette[:3]) if palette else '原配方色板'}）。",
        "fullPrompt": whitebox_huashu_recipe(title, slug, txt, palette),
    })
    hs_count += 1

repos_meta.append({
    "id": "huashu-art-motion",
    "name": "画术艺术动画",
    "repo": "Kahoochen/huashu-art-motion",
    "url": "https://github.com/Kahoochen/huashu-art-motion",
    "desc": "57 套艺术流派代码画风 + 9 套解说动画语法（已全部去除本地路径并白模化，支持 {{填空参数}} 直接套用新主题）。",
    "count": hs_count,
    "banner": hs_banner,
    "bannerLabel": "查看全风格总览大图",
})

# ==============================================================================
# 3. Kahoochen/lemo-opuscar (White-Boxed — demo film plots stripped from prompts!)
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
    cat_en = item.get("cat_en") or ""
    uses = item.get("uses") or []
    line_cn = item.get("line_cn") or item.get("line") or ""
    film_cn = item.get("film_cn") or item.get("film") or ""
    dur = item.get("dur", "")
    desc = f"视觉类别：{cat}（样片《{film_cn}》{dur}s，{line_cn}）" if film_cn else line_cn
    fit = " / ".join(uses) if uses else cat

    # Pure White-Box prompt: ZERO demo story leakage!
    quick = f"【白模】用「{title}（{subtitle}）」纯代码短片风格制作 {{{{主题}}}}（文案={{{{核心文案}}}}，时长={{{{时长}}}}）：严格遵循 {cat}（{cat_en}）视觉质感、构图节奏与镜头语法，适配场景：{fit}。"
    full_prompt = (
        f"# 白模代码短片风格：{title} ({subtitle})\n\n"
        f"## 填空参数（已剔除原样片剧情）\n"
        f"- `{{{{主题}}}}`：你要制作的短片 / 解说 / 宣传片主题\n"
        f"- `{{{{核心文案}}}}`：分镜字幕、标题或解说词\n"
        f"- `{{{{画幅与时长}}}}`：如 `1920×1080` 或 `1080×1920`，时长 `{{{{时长}}}}` 秒\n"
        f"- `{{{{自定义配色}}}}`：留空则沿用 `{title}` 标准视觉色板\n\n"
        f"## 风格白模定位\n"
        f"- 风格编号：`{str(item.get('num', '')).zfill(2)}` · Slug：`{slug}`\n"
        f"- 视觉大类：{cat} ({cat_en})\n"
        f"- 最佳适用：{fit}\n"
        f"- 执行要求：以纯代码程序化渲染实现 `{subtitle}` 标志性的材质肌理、镜头调度、节奏切分与动态排版，严禁照搬原样片剧情，所有画面内容与文字均替换为上述 `{{{{填空参数}}}}`。\n"
        f"- 完整风格底层规范源码：https://github.com/Kahoochen/lemo-opuscar/blob/main/styles/{slug}.md\n"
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
        "category": f"{cat}（白模）",
        "tags": ["白模提示词", cat] + uses[:2],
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
    "desc": "99 套纯代码电影短片风格白模（已剥离原样片剧情，保留视觉质感、镜头语法与 99 张样片参考静帧）。",
    "count": lemo_count,
    "banner": "",
})

# ==============================================================================
# 4. Kahoochen/anidoodle (White-Boxed)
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
    "dry media": "干画媒介 Dry Media（白模）",
    "wet media": "湿画媒介 Wet Media（白模）",
    "print & ink": "版画与墨线 Print & Ink（白模）",
    "flat & graphic": "扁平与图形 Flat & Graphic（白模）",
    "3d & craft": "立体与手工 3D & Craft（白模）",
    "screen & digital": "屏幕与数字 Screen & Digital（白模）",
}

ad_count = 0
for idx, st in enumerate(ad_styles, 1):
    slug = st["id"]
    name = st.get("name", slug)
    fam = st.get("family", "other")
    cat = family_cn.get(fam, fam)
    medium = st.get("medium", "")
    ref_md = ad_dir / "references" / "styles" / f"{slug}.md"
    raw_md = ref_md.read_text(encoding="utf-8") if ref_md.exists() else f"Family: {fam}\nMedium: {medium}"
    palette = extract_colors(raw_md)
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
        "tags": ["白模提示词", fam, "确定性渲染"],
        "accent": accent,
        "palette": palette or [accent],
        "description": medium,
        "fit": "代码手绘插画 / 循环动效 / 科普短片（已去示范物体白模化）",
        "preview": ad_tiles.get(slug, ""),
        "previewType": "image" if slug in ad_tiles else "none",
        "quickPrompt": f"【白模】用「{name}（{slug}）」物理媒介手绘风格绘制 {{{{绘制主体与动作}}}}：严格模拟其纸张与笔触肌理——{medium[:110]}",
        "fullPrompt": whitebox_anidoodle(name, slug, fam, medium, raw_md, palette),
    })
    ad_count += 1

repos_meta.append({
    "id": "anidoodle",
    "name": "Anidoodle 32",
    "repo": "Kahoochen/anidoodle",
    "url": "https://github.com/Kahoochen/anidoodle",
    "desc": "32 种确定性代码手绘媒介白模（已剥离示范物体，保留完整物理媒介与笔触肌理规范 + 32 张单卡切图预览）。",
    "count": ad_count,
    "banner": ad_banner,
    "bannerLabel": "查看 32 种风格总览 Contact Sheet",
})

# ==============================================================================
# 5. Kahoochen/code-animation-prompts (White-Boxed)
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
    tags = list(dict.fromkeys(["白模提示词", series_label] + (item.get("tags") or [])[:2]))

    rel_md = item.get("file") or ""
    md_path = cap_dir / rel_md if rel_md else None
    raw_md = md_path.read_text(encoding="utf-8") if (md_path and md_path.exists()) else desc

    rel_img = item.get("image") or ""
    img_path = cap_dir / rel_img if rel_img else None
    preview = ""
    if img_path and img_path.exists():
        safe_name = f"{sid}{img_path.suffix.lower()}"
        preview = copy_asset(img_path, f"code-animation-prompts/{safe_name}")

    palette = extract_colors(raw_md)
    accent = palette[0] if palette else "#6E4726"

    quick = f"【白模】用「{name}（{sid}）」代码动效呈现 {{{{主题与文案}}}}：{desc}" + (f"（适配情绪/场景：{fit}）" if fit else "")
    full_wb = whitebox_code_anim(sid, name, series_label, category, desc, fit, item.get("tags") or [], raw_md, palette)

    entries.append({
        "id": f"code-animation-prompts:{sid}",
        "repo": "code-animation-prompts",
        "repoName": "代码动画 341",
        "repoUrl": "https://github.com/Kahoochen/code-animation-prompts",
        "sourceUrl": "https://github.com/Kahoochen/code-animation-prompts",
        "slug": sid,
        "index": sid,
        "title": name,
        "subtitle": f"{series_label} · {category}",
        "category": f"{series_label}（白模）",
        "tags": tags,
        "accent": accent,
        "palette": palette or [accent],
        "description": desc,
        "fit": fit or category,
        "preview": preview,
        "previewType": "image" if preview else "none",
        "quickPrompt": quick,
        "fullPrompt": full_wb,
    })
    cap_count += 1

repos_meta.append({
    "id": "code-animation-prompts",
    "name": "代码动画 341",
    "repo": "Kahoochen/code-animation-prompts",
    "url": "https://github.com/Kahoochen/code-animation-prompts",
    "desc": "341 种代码动效白模提示词与 196 张参考静帧（已统一封装 {{填空参数}}、核心动效机制与可复用 Canvas 骨架）。",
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
        quick = f"【白模】为 {{{{画面主体}}}} 施加「{title}（{cat}）」光学/影像特效：还原其标志性光学质感、颗粒与色调特征（{dating}）。"
        full_prompt = (
            f"# 白模视觉特效：{title} ({cat})\n\n"
            f"## 填空参数\n"
            f"- `{{{{画面主体}}}}`：你要施加该视觉特效的人物 / 场景 / 镜头\n"
            f"- `{{{{强度}}}}`：轻度质感点缀 / 强风格化全屏复刻\n\n"
            f"## 光学与时代特征\n"
            f"- Slug: `{slug}` · Type: `{kind}` · Era/Chapter: `{cat}`\n"
            f"- Origin / Dating: {dating}\n"
            f"- Typography Pairing: {font_info} ({item.get('fontCategory', '')})\n"
            f"- Reference Page: {page_url}\n\n"
            f"## 通用执行提示词\n"
            f"Render {{{{画面主体}}}} in the authentic visual effect style of {title} ({cat}): {dating}. "
            f"Reproduce its period-accurate optical artifacts, surface grain, lighting falloff, and tonal color science.\n"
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
            "tags": ["白模提示词", cat, "LetzAI 图鉴"],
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
        "desc": "收录 Atlas of Visual Effects（1820s–2020s）全站 527 种影像与视觉特效白模图鉴，全部带视觉预览与原页面直链。",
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
    "generatedAt": "2026-12-27",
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
