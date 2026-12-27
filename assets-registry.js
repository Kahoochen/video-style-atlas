window.MOTION_ASSET_REGISTRY = {
  version: "1.0.0",
  updatedAt: "2026-12-27",
  templates: [
    {
      id: "t01-diagonal-whip-card",
      name: "世界画布 × 斜向运镜三站卡片（DiagonalWhipCard）",
      version: "1.0.0",
      category: "空间漫游 / 口播观点卡",
      tags: ["世界画布", "斜向运镜0.73s", "背景虚化退后", "横竖屏双版", "同代码几何白模", "零缓慢推进"],
      sourcePath: "remotion-lib/src/templates/DiagonalWhipCard.tsx",
      dependencies: ["remotion@^4.0.250", "react@^19.0.0"],
      aspectRatios: ["9:16 (1080×1920)", "16:9 (1920×1080)"],
      compatibleStyles: ["style-pablo-dark-orange", "style-editorial-cream", "style-darklab-cyan"],
      compatibleFonts: ["font-grotesque-cn", "font-editorial-serif", "font-tech-mono"],
      compatibleBackgrounds: ["bg-dark-grid", "bg-paper-grain", "bg-cyber-dots", "bg-wireframe-axis"],
      variants: {
        styledV: { label: "复刻原版 9:16", preview: "assets/remotion-lib/t01-styled-9x16.webp", compositionId: "DiagonalWhipCard-Styled-Vertical" },
        geoV: { label: "几何白模 9:16", preview: "assets/remotion-lib/t01-geo-9x16.webp", compositionId: "DiagonalWhipCard-Geo-Vertical" },
        styledH: { label: "复刻原版 16:9", preview: "assets/remotion-lib/t01-styled-16x9.webp", compositionId: "DiagonalWhipCard-Styled-Horizontal" },
        restyledV: { label: "换风格实测（暖纸风）", preview: "assets/remotion-lib/t01-restyled-9x16.webp", compositionId: "DiagonalWhipCard-Restyled-Vertical" }
      },
      motionSpec: "世界画布单摄像机漫游；02 倾斜摆放(TILT.Y ±10°, TILT.X 4°)；04 斜向运镜(0.73s 先拉远至 0.88 再斜推 + 8.5° 弧线 S-curve + 3.5px 运动模糊)；07 背景虚化(旧卡退至 Scale 94% / Blur 4px / Brightness 55%)；标题横向方向模糊弹性甩入；永久剔除第5点缓慢推进。",
      params: {
        mode: "styled | geometric",
        styleId: "style-pablo-dark-orange",
        fontId: "optional override",
        backgroundId: "optional override",
        brandTag: "MOTION ATLAS",
        stations: "[{ kicker, title, metric, body }]"
      },
      usage: "收到用户口播 + 指定风格时，直接 import DiagonalWhipCard 并传入新 stations 与目标 styleId，严禁重写成静态 PPT。支持 9:16 与 16:9 自动适配。",
      callConfig: {
        assetType: "motion-template",
        templateId: "t01-diagonal-whip-card",
        version: "1.0.0",
        sourcePath: "remotion-lib/src/templates/DiagonalWhipCard.tsx",
        compositionIds: {
          verticalStyled: "DiagonalWhipCard-Styled-Vertical",
          verticalGeo: "DiagonalWhipCard-Geo-Vertical",
          horizontalStyled: "DiagonalWhipCard-Styled-Horizontal",
          horizontalGeo: "DiagonalWhipCard-Geo-Horizontal"
        },
        props: {
          mode: "styled",
          styleId: "style-editorial-cream",
          brandTag: "{{你的品牌名}}",
          stations: [
            { kicker: "01 · 观点一", title: "{{标题一}}", metric: "{{核心数字}}", body: "{{一句解释}}" },
            { kicker: "02 · 观点二", title: "{{标题二}}", metric: "{{核心数字}}", body: "{{一句解释}}" },
            { kicker: "03 · 观点三", title: "{{标题三}}", metric: "{{核心数字}}", body: "{{一句解释}}" }
          ]
        }
      }
    }
  ],
  styles: [
    {
      id: "style-pablo-dark-orange",
      name: "暗黑炽焰橙 · Dark Orange",
      version: "1.0.0",
      category: "暗黑高燃",
      tags: ["炽焰橙", "光学辉光", "高对比", "原版复刻"],
      sourcePath: "remotion-lib/src/styles/index.ts",
      dependencies: ["remotion@^4.0.250"],
      defaultFontId: "font-grotesque-cn",
      defaultBackgroundId: "bg-dark-grid",
      palette: ["#09090B", "#141418", "#FF5A00", "#FFFFFF"],
      usage: "90% 炭黑 + 8% 纯白 + 2% 炽焰橙，适合个人品牌史、高燃观点与强冲击叙事。",
      callConfig: {
        assetType: "style-token",
        styleId: "style-pablo-dark-orange",
        defaultFontId: "font-grotesque-cn",
        defaultBackgroundId: "bg-dark-grid",
        colors: { canvas: "#09090B", surface: "rgba(20,20,24,0.92)", accent: "#FF5A00", textPrimary: "#FFFFFF" }
      }
    },
    {
      id: "style-editorial-cream",
      name: "暖纸杂志棕 · Editorial Cream",
      version: "1.0.0",
      category: "浅色人文",
      tags: ["暖米纸", "咖啡棕", "杂志感", "换风格验证"],
      sourcePath: "remotion-lib/src/styles/index.ts",
      dependencies: ["remotion@^4.0.250"],
      defaultFontId: "font-editorial-serif",
      defaultBackgroundId: "bg-paper-grain",
      palette: ["#FAF7F2", "#FFFFFF", "#7A4F2B", "#231F1D"],
      usage: "暖米纸底 + 咖啡棕信号色 + 人文宋体，适合深度科普、观点拆解与轻松口播包装。",
      callConfig: {
        assetType: "style-token",
        styleId: "style-editorial-cream",
        defaultFontId: "font-editorial-serif",
        defaultBackgroundId: "bg-paper-grain",
        colors: { canvas: "#FAF7F2", surface: "rgba(255,255,255,0.96)", accent: "#7A4F2B", textPrimary: "#231F1D" }
      }
    },
    {
      id: "style-darklab-cyan",
      name: "纯黑电光青 · Dark-Lab Cyan",
      version: "1.0.0",
      category: "硬核科技",
      tags: ["纯黑实验室", "电光青", "算法科普", "换风格验证"],
      sourcePath: "remotion-lib/src/styles/index.ts",
      dependencies: ["remotion@^4.0.250"],
      defaultFontId: "font-tech-mono",
      defaultBackgroundId: "bg-cyber-dots",
      palette: ["#030712", "#0A1220", "#22D3EE", "#F8FAFC"],
      usage: "纯黑虚空 + 电光青辉光 + 等宽字体，适合 AI 原理、代码工具与硬核数据对比。",
      callConfig: {
        assetType: "style-token",
        styleId: "style-darklab-cyan",
        defaultFontId: "font-tech-mono",
        defaultBackgroundId: "bg-cyber-dots",
        colors: { canvas: "#030712", surface: "rgba(10,18,32,0.92)", accent: "#22D3EE", textPrimary: "#F8FAFC" }
      }
    }
  ],
  fonts: [
    {
      id: "font-grotesque-cn",
      name: "粗几何黑体 · Grotesque CN",
      version: "1.0.0",
      category: "无衬线 / 强冲击",
      tags: ["口播主标题", "暗黑科技", "现代几何"],
      sourcePath: "remotion-lib/src/fonts/index.ts",
      dependencies: ["System CJK Sans"],
      sampleFamily: '"PingFang SC", "Microsoft YaHei", "Inter", system-ui, sans-serif',
      weight: 800,
      usage: "适合高留存暗黑动效、观点大字、数据指标卡，笔画粗壮清晰。",
      callConfig: { assetType: "font-token", fontId: "font-grotesque-cn", displayWeight: 800, letterSpacing: "-0.02em" }
    },
    {
      id: "font-editorial-serif",
      name: "人文杂志宋体 · Editorial Serif",
      version: "1.0.0",
      category: "衬线 / 杂志人文",
      tags: ["人文科普", "暖纸杂志", "质感金句"],
      sourcePath: "remotion-lib/src/fonts/index.ts",
      dependencies: ["System CJK Serif"],
      sampleFamily: '"Songti SC", "Noto Serif SC", "SimSun", Georgia, serif',
      weight: 700,
      usage: "适合文化科普、书评、人物故事、暖纸风知识卡片。",
      callConfig: { assetType: "font-token", fontId: "font-editorial-serif", displayWeight: 700, letterSpacing: "0.01em" }
    },
    {
      id: "font-tech-mono",
      name: "实验室等宽 · Tech Mono",
      version: "1.0.0",
      category: "等宽 / 硬核算法",
      tags: ["代码科普", "遥测数据", "AI实验室"],
      sourcePath: "remotion-lib/src/fonts/index.ts",
      dependencies: ["JetBrains Mono / Consolas"],
      sampleFamily: '"JetBrains Mono", Consolas, "Microsoft YaHei", monospace',
      weight: 700,
      usage: "适合算法可视化、参数遥测、工程代码演示。",
      callConfig: { assetType: "font-token", fontId: "font-tech-mono", displayWeight: 700, letterSpacing: "-0.01em" }
    }
  ],
  backgrounds: [
    {
      id: "bg-dark-grid",
      name: "暗黑工程网格 · Dark Grid",
      version: "1.0.0",
      category: "暗黑空间",
      tags: ["细网格", "暗角聚光", "世界画布"],
      sourcePath: "remotion-lib/src/backgrounds/index.tsx",
      dependencies: ["remotion@^4.0.250"],
      baseColor: "#09090B",
      gridColor: "rgba(255,255,255,0.08)",
      accentGlow: "rgba(255,90,0,0.20)",
      pattern: "grid",
      usage: "用于暗黑 3D 时间轴与世界画布底图，提供空间参照而不抢前景。",
      callConfig: { assetType: "background-token", backgroundId: "bg-dark-grid", pattern: "grid", baseColor: "#09090B" }
    },
    {
      id: "bg-paper-grain",
      name: "暖纸细纹画布 · Editorial Paper",
      version: "1.0.0",
      category: "浅色人文",
      tags: ["暖米纸", "细格线", "温和阅读"],
      sourcePath: "remotion-lib/src/backgrounds/index.tsx",
      dependencies: ["remotion@^4.0.250"],
      baseColor: "#FAF7F2",
      gridColor: "rgba(122,79,43,0.10)",
      accentGlow: "rgba(217,163,106,0.18)",
      pattern: "paper",
      usage: "用于暖纸杂志风格与人文知识科普。",
      callConfig: { assetType: "background-token", backgroundId: "bg-paper-grain", pattern: "paper", baseColor: "#FAF7F2" }
    },
    {
      id: "bg-cyber-dots",
      name: "实验室微点阵 · Cyber Dots",
      version: "1.0.0",
      category: "硬核科技",
      tags: ["纯黑点阵", "青蓝光晕", "AI科普"],
      sourcePath: "remotion-lib/src/backgrounds/index.tsx",
      dependencies: ["remotion@^4.0.250"],
      baseColor: "#030712",
      gridColor: "rgba(34,211,238,0.22)",
      accentGlow: "rgba(34,211,238,0.18)",
      pattern: "dots",
      usage: "用于 AI 算法可视化、代码动效与深色科技演示。",
      callConfig: { assetType: "background-token", backgroundId: "bg-cyber-dots", pattern: "dots", baseColor: "#030712" }
    },
    {
      id: "bg-wireframe-axis",
      name: "白模坐标标尺 · Wireframe Axis",
      version: "1.0.0",
      category: "几何白模",
      tags: ["白模专用", "安全区标尺", "中性灰"],
      sourcePath: "remotion-lib/src/backgrounds/index.tsx",
      dependencies: ["remotion@^4.0.250"],
      baseColor: "#F4F4F5",
      gridColor: "rgba(24,24,27,0.12)",
      accentGlow: "transparent",
      pattern: "axis",
      usage: "仅用于去风格几何白模版，验证构图、镜头坐标与横竖屏安全区。",
      callConfig: { assetType: "background-token", backgroundId: "bg-wireframe-axis", pattern: "axis", baseColor: "#F4F4F5" }
    }
  ]
};
