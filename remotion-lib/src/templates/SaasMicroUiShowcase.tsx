import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { FONTS_LIBRARY } from '../fonts';
import { GEOMETRIC_WIREFRAME_STYLE, STYLES_LIBRARY } from '../styles';
import { SaasMicroUiProps } from '../types';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
// 原片作者在 [That tutorial] 卡片 AE 速度图里亲手公开的精确贝塞尔曲线：0.76, 0.00, 0.24, 1.00！
const easeAE = Easing.bezier(0.76, 0.0, 0.24, 1.0);
const easeAESettle = Easing.bezier(0.16, 1.0, 0.3, 1.0);
const easeAEAccel = Easing.bezier(0.72, 0.0, 0.92, 0.38);
const easeOutBack = Easing.bezier(0.34, 1.42, 0.64, 1.0);

const BookmarkClockIcon: React.FC<{
  filled: boolean;
  showClock: boolean;
  size: number;
  color: string;
  bgFill: string;
}> = ({ filled, showClock, size, color, bgFill }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={{ overflow: 'visible' }}>
    <path
      d="M11 8C11 6.343 12.343 5 14 5H34C35.657 5 37 6.343 37 8V42L24 33.5L11 42V8Z"
      fill={filled ? color : 'none'}
      stroke={color}
      strokeWidth={3.2}
      strokeLinejoin="round"
    />
    {showClock && (
      <g transform="translate(35, 11)">
        <circle cx={0} cy={0} r={9.5} fill={bgFill} stroke={color} strokeWidth={2.8} />
        <path
          d="M0 -4.8V0.4L3.2 2.4"
          stroke={color}
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    )}
  </svg>
);

const AppBrandIcon: React.FC<{ size: number; isGeo: boolean; glow?: boolean }> = ({
  size,
  isGeo,
  glow = true,
}) => {
  if (isGeo) {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: size * 0.24,
          border: '2.5px dashed #18181B',
          background: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: size * 0.25,
          fontWeight: 800,
          color: '#18181B',
        }}
      >
        APP
      </div>
    );
  }
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.24,
        background:
          'radial-gradient(circle at 26% 108%, #FEDA75 0%, #FA7E1E 26%, #D62976 56%, #962FBF 80%, #4F5BD5 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: glow
          ? '0 10px 30px rgba(214, 41, 118, 0.5), 0 0 42px rgba(250, 126, 30, 0.35)'
          : '0 6px 16px rgba(0,0,0,0.18)',
      }}
    >
      <svg width={size * 0.66} height={size * 0.66} viewBox="0 0 36 36" fill="none">
        <rect x={4} y={4} width={28} height={28} rx={8} stroke="#FFFFFF" strokeWidth={2.8} />
        <circle cx={18} cy={18} r={6.5} stroke="#FFFFFF" strokeWidth={2.8} />
        <circle cx={26.2} cy={9.8} r={1.8} fill="#FFFFFF" />
      </svg>
    </div>
  );
};

const HandDrawnCallout: React.FC<{
  kind: 'like' | 'save' | 'forever';
  progress: number;
  color: string;
  glowColor?: string;
  scale?: number;
}> = ({ kind, progress, color, glowColor, scale = 1 }) => {
  const p = clamp01(progress);
  const filterStyle = glowColor
    ? `drop-shadow(0 0 10px ${glowColor}) drop-shadow(0 0 24px ${glowColor})`
    : undefined;

  if (kind === 'like') {
    const path1 =
      'M16 14 L10 44 L24 42 M33 27 L30 43 M34 18 L35 20 M44 15 L40 43 M53 26 L42 35 L52 43 M60 36 C68 35 72 28 65 27 C58 27 56 42 68 42';
    const path2 =
      'M26 56 L23 71 M27 49 L28 51 M40 50 L36 71 M33 57 L46 56 M55 50 L52 65 M51 71 L52 72 M65 50 L62 65 M61 71 L62 72';
    const arrow = 'M30 78 C 36 106, 72 114, 114 100 M 98 90 L 116 100 L 101 113';
    return (
      <svg
        width={136 * scale}
        height={128 * scale}
        viewBox="0 0 136 128"
        fill="none"
        style={{ overflow: 'visible', filter: filterStyle }}
      >
        <path
          d={path1}
          stroke={color}
          strokeWidth={4.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={320}
          strokeDashoffset={320 * (1 - clamp01(p * 2.1))}
        />
        <path
          d={path2}
          stroke={color}
          strokeWidth={4.0}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={220}
          strokeDashoffset={220 * (1 - clamp01((p - 0.25) * 2.1))}
        />
        <path
          d={arrow}
          stroke={color}
          strokeWidth={4.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={180}
          strokeDashoffset={180 * (1 - clamp01((p - 0.45) * 1.9))}
        />
      </svg>
    );
  }

  if (kind === 'save') {
    const textPath =
      'M32 20 C16 18 12 31 25 35 C38 39 36 53 16 51 M55 34 C44 33 41 49 51 49 C56 49 59 41 59 35 L58 50 M68 35 L74 49 L84 35 M92 43 C101 42 104 34 97 34 C89 34 88 50 102 49';
    const subPath =
      'M58 63 L55 77 M59 56 L60 58 M72 56 L68 77 M65 64 L78 63 M84 76 L86 76 M93 76 L95 76 M102 76 L104 76';
    const arrow = 'M72 88 C 118 94, 146 66, 138 14 M 125 28 L 138 12 L 151 27';
    return (
      <svg
        width={165 * scale}
        height={110 * scale}
        viewBox="0 0 165 110"
        fill="none"
        style={{ overflow: 'visible', filter: filterStyle }}
      >
        <path
          d={textPath}
          stroke={color}
          strokeWidth={4.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={360}
          strokeDashoffset={360 * (1 - clamp01(p * 2.0))}
        />
        <path
          d={subPath}
          stroke={color}
          strokeWidth={4.0}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={180}
          strokeDashoffset={180 * (1 - clamp01((p - 0.3) * 2.0))}
        />
        <path
          d={arrow}
          stroke={color}
          strokeWidth={4.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={220}
          strokeDashoffset={220 * (1 - clamp01((p - 0.45) * 1.9))}
        />
      </svg>
    );
  }

  const wordPath =
    'M20 74 L30 16 L64 14 M24 44 L52 42 M68 56 C62 42 82 36 86 48 C90 60 72 68 68 56 M97 42 L93 64 M95 50 C100 41 110 40 114 45 M120 55 C132 53 137 42 128 41 C118 41 116 63 134 62 M144 43 L152 62 L166 42 M173 54 C185 52 190 42 181 41 C171 41 169 63 187 62 M198 42 L194 63 M196 50 C202 41 212 40 216 45 M226 24 C236 14 252 18 248 31 C245 40 232 42 231 53 M230 64 L231 66';
  const underlinePath = 'M18 86 Q 116 70, 224 78 M 94 94 Q 152 86, 204 92';
  return (
    <svg
      width={270 * scale}
      height={112 * scale}
      viewBox="0 0 270 112"
      fill="none"
      style={{ overflow: 'visible', filter: filterStyle }}
    >
      <path
        d={wordPath}
        stroke={color}
        strokeWidth={4.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={760}
        strokeDashoffset={760 * (1 - clamp01(p * 1.35))}
      />
      <path
        d={underlinePath}
        stroke={color}
        strokeWidth={4.0}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={360}
        strokeDashoffset={360 * (1 - clamp01((p - 0.58) * 2.4))}
      />
    </svg>
  );
};

/**
 * 动效模板 #02（v6 1:1 原片帧级复刻终极版 · 38.87s / 1166 帧 @ 30fps）
 *
 * 1:1 对齐 @mosycreate "Instagram Save Reminders" 全部真实时间码、原片口播与配乐、
 * 作者亲手公开的 AE 速度曲线 cubic-bezier(0.76, 0.00, 0.24, 1.00)、真实卡内视觉素材与
 * 极致镜头特写放大调度；同时通过 mode="geometric" 100% 共享完全相同的运动骨架与关键帧！
 */
export const SaasMicroUiShowcase: React.FC<SaasMicroUiProps> = ({
  mode,
  styleId,
  fontId,
  appName,
  darkHookLine,
  darkLosePrefix,
  sweepWords,
  sweepEndWord,
  whatIfPrefix,
  featureName,
  reminderMonth,
  reminderDay,
  reminderTime,
  doneText,
  notifyPrefix,
  notifyCardBody,
  notifySuffix,
  feedItems,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isPortrait = height > width;
  const isGeo = mode === 'geometric';

  const activeStyle = isGeo
    ? GEOMETRIC_WIREFRAME_STYLE
    : STYLES_LIBRARY[styleId] || STYLES_LIBRARY['style-saas-ig-light'];
  const activeFont =
    FONTS_LIBRARY[isGeo ? activeStyle.defaultFontId : fontId || activeStyle.defaultFontId] ||
    FONTS_LIBRARY['font-grotesque-cn'];

  const lightCanvas = isGeo ? '#F4F4F5' : '#EFEFF1';
  const surfaceBg = isGeo ? '#FFFFFF' : '#FFFFFF';
  const inkPrimary = isGeo ? '#18181B' : '#111827';
  const inkMuted = isGeo ? '#52525B' : '#6B7280';
  const doodleRed = isGeo ? '#18181B' : '#DC2626';

  const actLabel =
    frame < 77
      ? 'ACT 1 (0.00–2.55s) · SEE IT → LIKE IT → SAVE IT → SCROLL'
      : frame < 131
      ? 'ACT 2 (2.55–4.35s) · AND JUST LIKE THAT → YOU LOSE [IT]'
      : frame < 192
      ? 'ACT 3 (4.35–6.40s) · IN YOUR HUUUGE COLLECTION'
      : frame < 240
      ? 'ACT 4 (6.40–8.00s) · BUT, WHAT IF [INSTAGRAM]'
      : frame < 372
      ? 'ACT 5 (8.00–12.40s) · SAVE REMINDERS → POPOVER → AND DONE!'
      : frame < 450
      ? 'ACT 6A (12.40–15.00s) · INLINE NOTIFY 3.15x DOF MACRO'
      : frame < 558
      ? 'ACT 6B (15.00–18.60s) · REFERENCE → TUTORIAL → ORRR...'
      : 'ACT 7 (18.60–38.87s) · PIANO SOLO → FOREVER? → CREDITS';

  // =========================================================================
  // ACT 1 (0–77f, 0.00–2.55s) & ACT 2 (77–131f, 2.55–4.35s)
  // =========================================================================
  const renderAct1And2 = () => {
    const f2 = frame - 74;
    const isReplaced = f2 >= 33; // 3.57s 精准对齐 "you lose it"
    const words = (isGeo ? 'SLOT HOOK LINE TEXT' : darkHookLine).split(' ');

    const curIn = easeAESettle(clamp01((f2 - 14) / 14));
    const curArc = Math.sin(curIn * Math.PI) * -68;
    const curOut = easeAEAccel(clamp01((f2 - 36) / 20));
    const cursorX = isReplaced
      ? interpolate(curOut, [0, 1], [-110, width * 0.62])
      : interpolate(curIn, [0, 1], [-360, -155]);
    const cursorY = isReplaced
      ? interpolate(curOut, [0, 1], [76, 52]) + Math.sin(curOut * Math.PI) * 32
      : interpolate(curIn, [0, 1], [230, 38]) + curArc;
    const cursorRot = isReplaced ? interpolate(clamp01((f2 - 36) / 9), [0, 1], [-16, 78]) : -18;
    const cursorBlurX = isReplaced && f2 > 44 ? interpolate(f2, [44, 57], [0, 26], { extrapolateRight: 'clamp' }) : 0;

    const act2SettleScale = interpolate(easeAESettle(clamp01(f2 / 22)), [0, 1], [1.06, 1.0]);
    const act2ExitZoom = interpolate(easeAEAccel(clamp01((f2 - 48) / 9)), [0, 1], [1.0, 1.08]);
    const selectProgress = clamp01((f2 - 23) / 8);
    const thumbPop = spring({ frame: Math.max(0, f2 - 33), fps, config: { damping: 15, stiffness: 220 } });

    // --- Act 1 真实 1:1 卡点 ---
    // 0–15f (0.0–0.5s): "See it" 满屏海报拉远
    // 15–35f (0.5–1.17s): "Like it" 双击白心 + 红心 + 手绘 Like it!!
    // 35–55f (1.17–1.83s): "Save it" 80/80 S-curve 甩镜锁书签 2.3x 特写 + 手绘 Save it... + 点击涟漪
    // 55–77f (1.83–2.55s): "Scroll" 纵向模糊高速上滑 + 白页左滑揭开 Act 2！
    const f1 = frame;
    const showAct1 = f1 <= 82;

    const pullT = easeAESettle(clamp01(f1 / 18));
    const likeFocusT = easeAE(clamp01((f1 - 12) / 16));
    const savePanT = easeAE(clamp01((f1 - 30) / 18));
    const scrollT = easeAE(clamp01((f1 - 54) / 16));
    const peelT = easeAE(clamp01((f1 - 63) / 16));

    const camScale =
      interpolate(pullT, [0, 1], [2.45, 1.04]) *
      interpolate(likeFocusT, [0, 1], [1.0, 1.08]) *
      interpolate(savePanT, [0, 1], [1.0, isPortrait ? 1.85 : 2.15]);

    const camX =
      interpolate(likeFocusT, [0, 1], [0, isPortrait ? 80 : 110]) +
      interpolate(savePanT, [0, 1], [0, isPortrait ? -500 : -700]);

    const camY =
      interpolate(pullT, [0, 1], [70, 0]) +
      interpolate(likeFocusT, [0, 1], [0, isPortrait ? -65 : -60]) +
      interpolate(savePanT, [0, 1], [0, isPortrait ? -290 : -310]) +
      interpolate(scrollT, [0, 1], [0, -1100]);

    const camRot = interpolate(pullT, [0, 1], [-4.2, 0]) + Math.sin(savePanT * Math.PI) * -3.0;
    const act1HBlur =
      interpolate(pullT, [0, 0.7, 1], [14, 2.5, 0]) +
      Math.sin(savePanT * Math.PI) * 16 +
      Math.sin(peelT * Math.PI) * 18;
    const act1VBlur = Math.sin(scrollT * Math.PI) * 28;

    const heartPop = spring({ frame: Math.max(0, f1 - 15), fps, config: { damping: 12, stiffness: 250 } });
    const bigHeartOpacity = interpolate(f1, [14, 18, 27, 33], [0, 0.92, 0.92, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    const saveClicked = f1 >= 47; // 1.56s 精准对齐 "Save it" 点击
    const savePop = spring({ frame: Math.max(0, f1 - 47), fps, config: { damping: 12, stiffness: 260 } });
    const saveRippleT = clamp01((f1 - 47) / 14);

    const cardW = isPortrait ? 820 : 880;
    const posterH = isPortrait ? 600 : 540;

    return (
      <AbsoluteFill style={{ overflow: 'hidden' }}>
        <svg width="0" height="0" style={{ position: 'absolute' }}>
          <defs>
            <filter id="act1-dir-blur">
              <feGaussianBlur stdDeviation={`${act1HBlur.toFixed(1)} ${act1VBlur.toFixed(1)}`} />
            </filter>
            <filter id="cur-hblur">
              <feGaussianBlur stdDeviation={`${cursorBlurX.toFixed(1)} 0`} />
            </filter>
          </defs>
        </svg>

        {/* 底层：Act 2 暖暗角暗场 */}
        <AbsoluteFill
          style={{
            background: isGeo
              ? '#F4F4F5'
              : 'radial-gradient(ellipse 60% 52% at 14% 96%, rgba(196, 122, 34, 0.55) 0%, transparent 62%), radial-gradient(ellipse 58% 50% at 88% 94%, rgba(190, 38, 108, 0.46) 0%, transparent 60%), radial-gradient(circle at 50% 45%, #232026 0%, #111013 100%)',
            justifyContent: 'center',
            alignItems: 'center',
            transform: `scale(${act2SettleScale * act2ExitZoom})`,
          }}
        >
          {f2 >= 0 && (
            <>
              {!isReplaced ? (
                <div
                  style={{
                    fontFamily: activeFont.bodyFamily,
                    fontSize: isPortrait ? 56 : 66,
                    fontWeight: 500,
                    color: isGeo ? '#18181B' : '#F4F4F5',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                  }}
                >
                  {words.map((w, wi) => {
                    const wt = easeAESettle(clamp01((f2 - wi * 3.2) / 11));
                    const wBlur = interpolate(wt, [0, 1], [10, 0]);
                    const isFirst = wi === 0;
                    return (
                      <span
                        key={wi}
                        style={{
                          opacity: wt,
                          transform: `translateY(${interpolate(wt, [0, 1], [14, 0])}px)`,
                          filter: wBlur > 0.3 ? `blur(${wBlur.toFixed(1)}px)` : 'none',
                          padding: isFirst ? '4px 14px' : 0,
                          borderRadius: 6,
                          background:
                            isFirst && selectProgress > 0.02
                              ? isGeo
                                ? `rgba(24,24,27,${0.22 * selectProgress})`
                                : `rgba(255,255,255,${0.34 * selectProgress})`
                              : 'transparent',
                        }}
                      >
                        {w}
                      </span>
                    );
                  })}
                </div>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: isPortrait ? 26 : 42,
                    fontFamily: activeFont.displayFamily,
                    fontSize: isPortrait ? 72 : 90,
                    fontWeight: 800,
                    color: isGeo ? '#18181B' : '#FFFFFF',
                  }}
                >
                  <span>{isGeo ? 'REPLACE' : darkLosePrefix}</span>
                  {/* 真实原片主图缩略图 + 虚线选中框 */}
                  <div
                    style={{
                      width: isPortrait ? 176 : 216,
                      height: isPortrait ? 132 : 162,
                      borderRadius: 14,
                      border: `3px dashed ${isGeo ? '#18181B' : 'rgba(255,255,255,0.9)'}`,
                      padding: 6,
                      transform: `scale(${interpolate(thumbPop, [0, 1], [0.45, 1])}) rotate(${interpolate(
                        thumbPop,
                        [0, 1],
                        [-8, 0]
                      )}deg)`,
                      boxShadow: isGeo ? 'none' : '0 14px 36px rgba(0,0,0,0.55)',
                      background: isGeo ? '#FFFFFF' : 'rgba(255,255,255,0.08)',
                    }}
                  >
                    {isGeo ? (
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          borderRadius: 8,
                          background: '#E4E4E7',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 22,
                          color: '#18181B',
                        }}
                      >
                        MEDIA_ITEM
                      </div>
                    ) : (
                      <Img
                        src={staticFile('t02-assets/hero_poster.jpg')}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }}
                      />
                    )}
                  </div>
                </div>
              )}

              {f2 >= 14 && (
                <div
                  style={{
                    position: 'absolute',
                    transform: `translate(${cursorX}px, ${cursorY}px) rotate(${cursorRot}deg)`,
                    filter:
                      cursorBlurX > 0.5
                        ? 'url(#cur-hblur)'
                        : isGeo
                        ? 'none'
                        : 'drop-shadow(0 10px 18px rgba(0,0,0,0.55))',
                  }}
                >
                  <svg width="52" height="52" viewBox="0 0 36 36" fill="none">
                    <path
                      d="M7 4L28 18L17 20L12 31L7 4Z"
                      fill={isGeo ? '#18181B' : '#FFFFFF'}
                      stroke={isGeo ? '#FFFFFF' : '#18181B'}
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}
            </>
          )}
        </AbsoluteFill>

        {/* 顶层：Act 1 白色 Feed 页 */}
        {showAct1 && (
          <AbsoluteFill
            style={{
              backgroundColor: lightCanvas,
              transform: `translateX(${interpolate(peelT, [0, 1], [0, -width * 1.08])}px)`,
              boxShadow: peelT > 0.02 ? '24px 0 60px rgba(0,0,0,0.55)' : 'none',
              justifyContent: 'center',
              alignItems: 'center',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                transform: `translate(${camX}px, ${camY}px) scale(${camScale}) rotate(${camRot}deg)`,
                filter: act1HBlur + act1VBlur > 0.6 ? 'url(#act1-dir-blur)' : 'none',
                position: 'relative',
              }}
            >
              <div
                style={{
                  width: cardW,
                  background: surfaceBg,
                  borderRadius: isGeo ? 8 : 28,
                  border: `${isGeo ? 2.5 : 1}px ${isGeo ? 'dashed' : 'solid'} ${activeStyle.colors.surfaceBorder}`,
                  boxShadow: isGeo ? 'none' : '0 26px 64px rgba(15, 23, 42, 0.14)',
                  padding: 28,
                  position: 'relative',
                }}
              >
                {/* 头部 */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 999,
                        background: isGeo
                          ? '#E4E4E7'
                          : 'linear-gradient(135deg, #F97316 0%, #E1306C 100%)',
                        border: isGeo ? '2px dashed #18181B' : 'none',
                      }}
                    />
                    <div>
                      <div style={{ fontSize: 23, fontWeight: 800, color: inkPrimary }}>
                        {isGeo ? 'SLOT.CREATOR' : feedItems[0].handle}
                      </div>
                      <div style={{ fontSize: 15, color: inkMuted }}>
                        {isGeo ? 'META.SUBTITLE' : 'Did you see that?'}
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: '8px 22px',
                      borderRadius: 10,
                      border: `1.5px ${isGeo ? 'dashed' : 'solid'} ${inkPrimary}33`,
                      fontSize: 17,
                      fontWeight: 700,
                      color: inkPrimary,
                    }}
                  >
                    Follow
                  </div>
                </div>

                {/* 真实原片高清 SEE IT!! 特技机车海报 */}
                <div
                  style={{
                    width: '100%',
                    height: posterH,
                    borderRadius: isGeo ? 6 : 20,
                    overflow: 'hidden',
                    position: 'relative',
                    border: isGeo ? '2px dashed #18181B' : 'none',
                    background: isGeo ? '#F4F4F5' : '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {isGeo ? (
                    <span style={{ fontFamily: activeFont.monoFamily, fontSize: 26, color: '#52525B' }}>
                      [ HERO POSTER MEDIA SLOT ]
                    </span>
                  ) : (
                    <Img
                      src={staticFile('t02-assets/hero_poster.jpg')}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  )}

                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: bigHeartOpacity,
                      transform: `scale(${interpolate(heartPop, [0, 1], [0.35, 1.1])})`,
                      filter: isGeo ? 'none' : 'drop-shadow(0 0 28px rgba(255,255,255,0.85))',
                      pointerEvents: 'none',
                    }}
                  >
                    <svg width="160" height="160" viewBox="0 0 48 48" fill={isGeo ? '#18181B' : '#FFFFFF'}>
                      <path d="M24 41.5L21.3 39C11.6 30.2 5.2 24.4 5.2 17.3C5.2 11.5 9.8 7 15.6 7C18.9 7 22.1 8.5 24 11C25.9 8.5 29.1 7 32.4 7C38.2 7 42.8 11.5 42.8 17.3C42.8 24.4 36.4 30.2 26.7 39L24 41.5Z" />
                    </svg>
                  </div>
                </div>

                {/* 底部交互栏 */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: 22,
                    padding: '0 6px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        transform: `scale(${f1 >= 15 ? interpolate(heartPop, [0, 1], [0.65, 1]) : 1})`,
                      }}
                    >
                      <svg width="34" height="34" viewBox="0 0 48 48">
                        <path
                          d="M24 41.5L21.3 39C11.6 30.2 5.2 24.4 5.2 17.3C5.2 11.5 9.8 7 15.6 7C18.9 7 22.1 8.5 24 11C25.9 8.5 29.1 7 32.4 7C38.2 7 42.8 11.5 42.8 17.3C42.8 24.4 36.4 30.2 26.7 39L24 41.5Z"
                          fill={f1 >= 15 ? (isGeo ? '#18181B' : '#EF4444') : 'none'}
                          stroke={f1 >= 15 ? (isGeo ? '#18181B' : '#EF4444') : inkPrimary}
                          strokeWidth="3.5"
                        />
                      </svg>
                      <span style={{ fontSize: 21, fontWeight: 700, color: inkPrimary }}>2.1K</span>
                    </div>
                    <span style={{ fontSize: 21, fontWeight: 600, color: inkMuted }}>💬 115</span>
                    <span style={{ fontSize: 21, fontWeight: 600, color: inkMuted }}>➤ 50</span>
                  </div>

                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {saveClicked && (
                      <div
                        style={{
                          position: 'absolute',
                          width: 82,
                          height: 82,
                          borderRadius: 999,
                          background: isGeo ? 'rgba(24,24,27,0.22)' : 'rgba(17,24,39,0.2)',
                          transform: `scale(${interpolate(saveRippleT, [0, 1], [0.35, 1.95])})`,
                          opacity: interpolate(saveRippleT, [0, 1], [0.9, 0]),
                        }}
                      />
                    )}
                    <div style={{ transform: `scale(${saveClicked ? interpolate(savePop, [0, 1], [0.72, 1]) : 1})` }}>
                      <BookmarkClockIcon
                        filled={saveClicked}
                        showClock={false}
                        size={38}
                        color={inkPrimary}
                        bgFill={surfaceBg}
                      />
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: 14, fontSize: 19, lineHeight: 1.45, color: inkMuted }}>
                  <strong style={{ color: inkPrimary }}>{isGeo ? 'HANDLE' : feedItems[0].handle}</strong>{' '}
                  {isGeo
                    ? 'SLOT.CAPTION_BODY · Placeholder caption line.'
                    : 'After scrolling through a thousand AI slop posts I wanted to make something by hand...'}
                </div>

                {f1 >= 16 && f1 < 38 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: isPortrait ? -4 : -118,
                      bottom: 72,
                      transform: 'rotate(-8deg)',
                      opacity: interpolate(f1, [30, 37], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
                      pointerEvents: 'none',
                    }}
                  >
                    <HandDrawnCallout
                      kind="like"
                      progress={(f1 - 16) / 12}
                      color={doodleRed}
                      glowColor={isGeo ? undefined : 'rgba(220,38,38,0.28)'}
                      scale={1.08}
                    />
                  </div>
                )}

                {f1 >= 36 && (
                  <div style={{ position: 'absolute', right: 14, bottom: -68, pointerEvents: 'none' }}>
                    <HandDrawnCallout
                      kind="save"
                      progress={(f1 - 36) / 12}
                      color={doodleRed}
                      glowColor={isGeo ? undefined : 'rgba(220,38,38,0.28)'}
                      scale={1.12}
                    />
                  </div>
                )}
              </div>

              <div
                style={{
                  width: cardW,
                  height: 460,
                  marginTop: 28,
                  background: surfaceBg,
                  borderRadius: isGeo ? 8 : 28,
                  border: `${isGeo ? 2.5 : 1}px ${isGeo ? 'dashed' : 'solid'} ${activeStyle.colors.surfaceBorder}`,
                  padding: 28,
                  opacity: f1 >= 50 ? 1 : 0,
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: 18,
                    background: isGeo
                      ? '#E4E4E7'
                      : 'linear-gradient(125deg, #0F172A 0%, #451A03 42%, #D97706 76%, #1E293B 100%)',
                  }}
                />
              </div>
            </div>
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    );
  };

  // =========================================================================
  // ACT 3 (131–192f, 4.35–6.40s): "in your huuuuge collection."
  // =========================================================================
  const renderAct3 = () => {
    const f = frame - 131;
    const sweepT = easeAESettle(clamp01(f / 44));
    const introBlockW = isPortrait ? 1850 : 2550;
    const wallW = isPortrait ? 2400 : 3200;
    const gapW = isPortrait ? 120 : 160;
    const finalOffset = -(introBlockW + gapW + wallW + gapW);

    const overshoot = f >= 40 ? Math.sin(clamp01((f - 40) / 14) * Math.PI) * -22 : 0;
    const trackX = interpolate(sweepT, [0, 1], [width * 0.15, finalOffset]) + overshoot;
    const hBlur = f < 42 ? Math.pow(1 - clamp01(f / 42), 1.35) * 26 : 0;
    const brakeSpring = spring({ frame: Math.max(0, f - 40), fps, config: { damping: 16, stiffness: 200 } });
    const exitPunch = easeAEAccel(clamp01((f - 55) / 6));

    return (
      <AbsoluteFill
        style={{
          backgroundColor: lightCanvas,
          justifyContent: 'center',
          alignItems: 'center',
          overflow: 'hidden',
          transform: `scale(${interpolate(exitPunch, [0, 1], [1, 1.14])})`,
        }}
      >
        <svg width="0" height="0" style={{ position: 'absolute' }}>
          <defs>
            <filter id="act3-hblur">
              <feGaussianBlur stdDeviation={`${hBlur.toFixed(1)} 0`} />
            </filter>
          </defs>
        </svg>

        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            display: 'flex',
            alignItems: 'center',
            gap: gapW,
            transform: `translateX(${trackX}px)`,
            filter: hBlur > 0.6 ? 'url(#act3-hblur)' : 'none',
          }}
        >
          {/* 巨型粉橙柔光字 IN YOUR */}
          <div
            style={{
              width: introBlockW,
              flexShrink: 0,
              textAlign: 'center',
              fontFamily: activeFont.displayFamily,
              fontSize: isPortrait ? 420 : 540,
              fontWeight: 900,
              letterSpacing: '-0.04em',
              whiteSpace: 'nowrap',
              ...(isGeo
                ? { color: 'transparent', WebkitTextStroke: '6px #18181B' }
                : {
                    background: 'linear-gradient(180deg, #F472B6 0%, #FB7185 45%, #FB923C 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    filter: 'drop-shadow(0 0 36px rgba(244, 114, 182, 0.55))',
                  }),
            }}
          >
            {isGeo ? 'SWEEP TEXT' : sweepWords}
          </div>

          {/* 100% 视口全高真实收藏缩略图墙（styled 用原片真实模糊墙，geo 用 3×8 线框网格） */}
          <div
            style={{
              width: wallW,
              height: height - 48,
              flexShrink: 0,
              display: 'flex',
              gap: 18,
              overflow: 'hidden',
            }}
          >
            {isGeo ? (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(8, 1fr)',
                  gridTemplateRows: 'repeat(3, 1fr)',
                  gap: 18,
                }}
              >
                {Array.from({ length: 24 }).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      borderRadius: 6,
                      background: '#FFFFFF',
                      border: '2px dashed #18181B',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: activeFont.monoFamily,
                      fontSize: 20,
                      color: '#52525B',
                    }}
                  >
                    {`ITEM_${String(i + 1).padStart(2, '0')}`}
                  </div>
                ))}
              </div>
            ) : (
              [0, 1].map((k) => (
                <Img
                  key={k}
                  src={staticFile('t02-assets/collection_bg.jpg')}
                  style={{ width: '50%', height: '100%', objectFit: 'cover', borderRadius: 12 }}
                />
              ))
            )}
          </div>

          {/* 急刹停顿 COLLECTION */}
          <div
            style={{
              width: width,
              flexShrink: 0,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              transform: `scale(${interpolate(brakeSpring, [0, 1], [1.1, 1])})`,
            }}
          >
            <span
              style={{
                fontFamily: activeFont.displayFamily,
                fontSize: isPortrait ? 132 : 210,
                fontWeight: 900,
                letterSpacing: '-0.03em',
                color: inkPrimary,
              }}
            >
              {isGeo ? 'END_BRAKE' : sweepEndWord}
            </span>
          </div>
        </div>

        {/* 粗白黑边领跑箭头（仅在白模模式绘制，原版模式已内置在真实收藏墙画面中避免双箭头） */}
        {isGeo && f < 33 && (
          <div
            style={{
              position: 'absolute',
              transform: `translateX(${interpolate(f, [0, 9, 25, 33], [-280, 0, 30, width * 0.68])}px) scale(${
                isPortrait ? 1.55 : 1.9
              })`,
              filter: isGeo ? 'none' : 'drop-shadow(0 16px 32px rgba(0,0,0,0.38))',
            }}
          >
            <svg width="116" height="84" viewBox="0 0 116 84" fill="none">
              <path
                d="M14 42H90M90 42L60 14M90 42L60 70"
                stroke="#18181B"
                strokeWidth="22"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M14 42H90M90 42L60 14M90 42L60 70"
                stroke="#FFFFFF"
                strokeWidth="13"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}
      </AbsoluteFill>
    );
  };

  // =========================================================================
  // ACT 4 (192–240f, 6.40–8.00s): "But, what if [IG]..."
  // =========================================================================
  const renderAct4 = () => {
    const f = frame - 192;
    const entryZoom = interpolate(easeAESettle(clamp01(f / 14)), [0, 1], [1.22, 1.0]);
    const expandT = easeAESettle(clamp01((f - 16) / 14));
    const colorIgnite = easeAESettle(clamp01((f - 18) / 18));
    const exitGlide = interpolate(easeAEAccel(clamp01((f - 40) / 8)), [0, 1], [1.0, 1.12]);

    const cols = isPortrait ? 14 : 24;
    const rows = isPortrait ? 24 : 13;

    return (
      <AbsoluteFill
        style={{
          backgroundColor: isGeo ? '#F4F4F5' : '#050507',
          justifyContent: 'center',
          alignItems: 'center',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: isPortrait ? 32 : 28,
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gridTemplateRows: `repeat(${rows}, 1fr)`,
            gap: 8,
          }}
        >
          {Array.from({ length: cols * rows }).map((_, i) => {
            const c = i % cols;
            const r = Math.floor(i / cols);
            const nx = c / (cols - 1);
            const ny = r / (rows - 1);
            const pulse =
              0.5 +
              0.35 * Math.sin(c * 0.8 + f * 0.24 + Math.cos(r * 0.6)) +
              0.25 * Math.cos(r * 0.9 - f * 0.18 + c * 0.35);
            const lit = clamp01((pulse - 0.36) * 2.1);

            let dotColor = isGeo ? '#18181B' : '#FFFFFF';
            if (!isGeo && colorIgnite > 0.05) {
              if (nx > 0.58 && ny < 0.52) dotColor = '#FB7185';
              else if (nx < 0.45 && ny > 0.45) dotColor = '#F59E0B';
              else if (nx >= 0.42 && ny >= 0.5) dotColor = '#C084FC';
              else dotColor = '#FDE68A';
            }

            const dotSize = isPortrait ? 15 : 16;
            return (
              <div
                key={i}
                style={{
                  width: dotSize,
                  height: dotSize,
                  borderRadius: 999,
                  margin: 'auto',
                  background: dotColor,
                  opacity: isGeo ? 0.08 + lit * 0.35 : 0.06 + lit * 0.85,
                  boxShadow: !isGeo && lit > 0.35 ? `0 0 ${Math.round(lit * 18)}px ${dotColor}` : 'none',
                }}
              />
            );
          })}
        </div>

        {!isGeo && (
          <AbsoluteFill
            style={{
              opacity: colorIgnite * 0.72,
              background:
                'radial-gradient(circle at 80% 20%, rgba(239, 68, 68, 0.36) 0%, transparent 46%), radial-gradient(circle at 58% 80%, rgba(168, 85, 247, 0.42) 0%, transparent 50%), radial-gradient(circle at 18% 72%, rgba(245, 158, 11, 0.34) 0%, transparent 48%)',
              pointerEvents: 'none',
            }}
          />
        )}

        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            gap: isPortrait ? 20 : 28,
            transform: `scale(${entryZoom * exitGlide})`,
          }}
        >
          <span
            style={{
              fontFamily: activeFont.displayFamily,
              fontSize: isPortrait ? 88 : 114,
              fontWeight: 900,
              color: isGeo ? '#18181B' : '#FFFFFF',
              textShadow: isGeo ? 'none' : '0 8px 32px rgba(0,0,0,0.65)',
            }}
          >
            {isGeo ? 'BUT,' : 'But,'}
          </span>
          {f >= 16 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: isPortrait ? 20 : 26,
                opacity: expandT,
                transform: `translateX(${interpolate(expandT, [0, 1], [54, 0])}px)`,
              }}
            >
              <span
                style={{
                  fontFamily: activeFont.bodyFamily,
                  fontSize: isPortrait ? 80 : 102,
                  fontWeight: 400,
                  color: isGeo ? '#52525B' : '#F4F4F5',
                }}
              >
                {isGeo ? 'WHAT IF' : whatIfPrefix}
              </span>
              <AppBrandIcon size={isPortrait ? 92 : 114} isGeo={isGeo} glow={true} />
            </div>
          )}
        </div>
      </AbsoluteFill>
    );
  };

  // =========================================================================
  // ACT 5 (240–372f, 8.00–12.40s): "...had Save Reminders? Save a post, set a reminder, and done!"
  // =========================================================================
  const renderAct5 = () => {
    const f = frame - 240;
    // 0–34f (8.0–9.13s): 流光扫字 "...had Save Reminders?"
    // 34–54f (9.13–9.80s): "Save a post" 书签 2.3x 贴脸特写 + 点击涟漪实心变黑
    // 54–100f (9.80–11.33s): "set a reminder" 摄像机右下跟踪弹窗 + 绿开关 + 蓝按钮点击收回
    // 100–132f (11.33–12.40s): "and done!" 书签平滑飞移起跳 Q 弹 + 左甩交接给 Act 6！
    const entryScale = interpolate(easeAESettle(clamp01(f / 14)), [0, 1], [0.92, 1.0]);
    const macroIconT = easeAE(clamp01((f - 28) / 18));
    const trackPopoverT = easeAE(clamp01((f - 48) / 20));
    const morphT = easeAE(clamp01((f - 94) / 16));
    const uiFadeOut = 1 - clamp01((f - 92) / 10);

    const stageZoom =
      entryScale *
      interpolate(macroIconT, [0, 1], [1.08, isPortrait ? 1.95 : 2.35]) *
      interpolate(trackPopoverT, [0, 1], [1.0, isPortrait ? 0.72 : 0.64]) *
      interpolate(morphT, [0, 1], [1.0, isPortrait ? 0.71 : 0.67]);

    const stagePanX =
      interpolate(macroIconT, [0, 1], [0, isPortrait ? -290 : -460]) +
      interpolate(trackPopoverT, [0, 1], [0, isPortrait ? 85 : 160]) +
      interpolate(morphT, [0, 1], [0, isPortrait ? 205 : 300]);

    const stagePanY =
      interpolate(macroIconT, [0, 1], [40, isPortrait ? 130 : 120]) +
      interpolate(trackPopoverT, [0, 1], [0, isPortrait ? -240 : -230]) +
      interpolate(morphT, [0, 1], [0, isPortrait ? 70 : 70]);

    const sweepPos = interpolate(clamp01(f / 28), [0, 1], [-35, 135]);
    const clicked = f >= 38; // 9.27s "Save a post"
    const iconAnticipate = f >= 34 && f < 38 ? interpolate(f, [34, 38], [1, 0.76]) : 1;
    const iconPop = spring({ frame: Math.max(0, f - 38), fps, config: { damping: 14, stiffness: 240 } });
    const rippleT = clamp01((f - 38) / 14);

    const dot1Scale = spring({ frame: Math.max(0, f - 50), fps, config: { damping: 14, stiffness: 250 } });
    const dot2Scale = spring({ frame: Math.max(0, f - 53), fps, config: { damping: 14, stiffness: 250 } });
    const popIn = spring({ frame: Math.max(0, f - 55), fps, config: { damping: 16, stiffness: 210 } });
    const popOutT = easeAE(clamp01((f - 90) / 10));
    const popScale = popIn * (1 - popOutT);

    const toggleOn = easeAE(clamp01((f - 68) / 10));
    const applyRippleT = clamp01((f - 86) / 10);

    // 102–132f (11.40–12.40s): "and done!" Q 弹跳跃 + 高速左甩
    const jf = f - 102;
    let jumpY = 0;
    let sqX = 1;
    let sqY = 1;
    let tilt = 0;
    if (jf >= 0) {
      if (jf < 4) {
        const t = jf / 4;
        jumpY = interpolate(t, [0, 1], [0, 22]);
        sqX = interpolate(t, [0, 1], [1, 1.24]);
        sqY = interpolate(t, [0, 1], [1, 0.78]);
        tilt = interpolate(t, [0, 1], [0, 5]);
      } else if (jf < 16) {
        const t = (jf - 4) / 12;
        jumpY = -Math.sin(t * Math.PI) * 165;
        sqX = 1 - Math.sin(t * Math.PI) * 0.15;
        sqY = 1 + Math.sin(t * Math.PI) * 0.2;
        tilt = Math.sin(t * Math.PI) * -14;
      } else {
        const landS = spring({ frame: jf - 16, fps, config: { damping: 14, stiffness: 230 } });
        sqX = interpolate(landS, [0, 1], [1.2, 1]);
        sqY = interpolate(landS, [0, 1], [0.82, 1]);
        jumpY = interpolate(landS, [0, 1], [12, 0]);
      }
    }

    const exitT = easeAEAccel(clamp01((f - 122) / 10));
    const exitX = interpolate(exitT, [0, 1], [0, -width * 1.05]);
    const exitHBlur = exitT * 28;
    const donePop = spring({ frame: Math.max(0, f - 104), fps, config: { damping: 15, stiffness: 220 } });

    const iconWorldX = interpolate(morphT, [0, 1], [isPortrait ? 270 : 340, isPortrait ? -210 : -290]);
    const iconWorldY = interpolate(morphT, [0, 1], [-155, 0]) + jumpY;
    const iconBaseScale = interpolate(morphT, [0, 1], [1, isPortrait ? 2.2 : 2.55]);

    return (
      <AbsoluteFill
        style={{
          backgroundColor: lightCanvas,
          justifyContent: 'center',
          alignItems: 'center',
          overflow: 'hidden',
        }}
      >
        <svg width="0" height="0" style={{ position: 'absolute' }}>
          <defs>
            <filter id="act5-hblur">
              <feGaussianBlur stdDeviation={`${exitHBlur.toFixed(1)} 0`} />
            </filter>
          </defs>
        </svg>

        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            transform: `translateX(${exitX}px) scale(${stageZoom}) translate(${stagePanX}px, ${stagePanY}px)`,
            filter: exitHBlur > 0.6 ? 'url(#act5-hblur)' : 'none',
          }}
        >
          {uiFadeOut > 0.01 && (
            <div
              style={{
                width: isPortrait ? 900 : 1260,
                position: 'absolute',
                opacity: uiFadeOut,
                transform: 'translateY(-110px)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
              }}
            >
              {/* 真实原片 hero_poster.jpg 右下底角（微虚化，与原片 f_08_50 1:1 对齐！） */}
              <div
                style={{
                  width: isPortrait ? 860 : 1140,
                  height: isPortrait ? 320 : 280,
                  marginLeft: -180,
                  marginTop: -80,
                  borderBottomRightRadius: 34,
                  overflow: 'hidden',
                  background: isGeo ? '#E4E4E7' : '#0F172A',
                  border: isGeo ? '2.5px dashed #18181B' : '2px solid rgba(255,255,255,0.7)',
                  boxShadow: isGeo ? 'none' : '0 22px 54px rgba(15,23,42,0.18)',
                  marginBottom: 30,
                }}
              >
                {!isGeo && (
                  <Img
                    src={staticFile('t02-assets/hero_poster.jpg')}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center bottom',
                      filter: 'blur(4px)',
                    }}
                  />
                )}
              </div>

              <div
                style={{
                  fontFamily: activeFont.bodyFamily,
                  fontSize: isPortrait ? 46 : 60,
                  fontWeight: 600,
                  color: inkMuted,
                }}
              >
                {isGeo ? 'FEATURE · ' : `${appName} had `}
                <span
                  style={{
                    fontWeight: 900,
                    ...(isGeo
                      ? { color: '#18181B', textDecoration: 'underline' }
                      : {
                          backgroundImage: `linear-gradient(90deg, #111827 0%, #111827 ${
                            sweepPos - 20
                          }%, #EC4899 ${sweepPos}%, #F59E0B ${sweepPos + 15}%, #111827 ${
                            sweepPos + 32
                          }%, #111827 100%)`,
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                        }),
                  }}
                >
                  {isGeo ? '[ FEATURE_NAME ]' : featureName}
                </span>
                ?
              </div>

              <div
                style={{
                  alignSelf: 'flex-end',
                  marginRight: isPortrait ? -30 : -110,
                  marginTop: 92,
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: -38,
                    left: 36,
                    width: 20,
                    height: 20,
                    borderRadius: 999,
                    background: surfaceBg,
                    border: isGeo ? '2px dashed #18181B' : 'none',
                    boxShadow: isGeo ? 'none' : '0 4px 12px rgba(0,0,0,0.08)',
                    transform: `scale(${dot1Scale * (1 - popOutT)})`,
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: -14,
                    left: 62,
                    width: 32,
                    height: 32,
                    borderRadius: 999,
                    background: surfaceBg,
                    border: isGeo ? '2px dashed #18181B' : 'none',
                    boxShadow: isGeo ? 'none' : '0 4px 12px rgba(0,0,0,0.08)',
                    transform: `scale(${dot2Scale * (1 - popOutT)})`,
                  }}
                />
                <div
                  style={{
                    width: isPortrait ? 560 : 620,
                    background: surfaceBg,
                    borderRadius: isGeo ? 8 : 34,
                    border: `${isGeo ? 2.5 : 1}px ${isGeo ? 'dashed' : 'solid'} ${activeStyle.colors.surfaceBorder}`,
                    boxShadow: isGeo ? 'none' : '0 34px 80px rgba(15, 23, 42, 0.16)',
                    padding: 34,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 22,
                    transformOrigin: 'top left',
                    transform: `scale(${Math.max(0.001, popScale)})`,
                    opacity: clamp01(popScale * 1.4),
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 36, fontWeight: 800, color: inkPrimary }}>
                      {isGeo ? 'POPOVER_TITLE' : 'Reminder'}
                    </span>
                    <div
                      style={{
                        width: 84,
                        height: 48,
                        borderRadius: 999,
                        padding: 4,
                        background: isGeo
                          ? toggleOn > 0.5
                            ? '#18181B'
                            : '#D4D4D8'
                          : toggleOn > 0.5
                          ? '#34C759'
                          : '#E5E7EB',
                        boxShadow: !isGeo && toggleOn > 0.5 ? '0 0 24px rgba(52,199,89,0.58)' : 'none',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 999,
                          background: '#FFFFFF',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                          transform: `translateX(${toggleOn * 36}px)`,
                        }}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
                    {[
                      { k: '📅 Month', v: isGeo ? 'M_SLOT' : reminderMonth },
                      { k: '📆 Day', v: isGeo ? 'D_SLOT' : reminderDay },
                      { k: '🕒 Time', v: isGeo ? 'T_SLOT' : reminderTime },
                    ].map((cell) => (
                      <div
                        key={cell.k}
                        style={{
                          padding: '14px 16px',
                          borderRadius: isGeo ? 4 : 16,
                          background: isGeo ? '#F4F4F5' : '#F8FAFC',
                          border: `1.5px ${isGeo ? 'dashed' : 'solid'} ${inkPrimary}18`,
                        }}
                      >
                        <div style={{ fontSize: 16, color: inkMuted, marginBottom: 6 }}>{cell.k}</div>
                        <div style={{ fontSize: 23, fontWeight: 700, color: inkPrimary }}>{cell.v} ⌄</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '2px 4px' }}>
                    <span style={{ fontSize: 22, fontWeight: 600, color: inkMuted }}>
                      {isGeo ? 'REPEAT_OPTION' : '🔁 Everyday'}
                    </span>
                    <div
                      style={{
                        width: 58,
                        height: 34,
                        borderRadius: 999,
                        padding: 3,
                        background: isGeo ? '#E4E4E7' : '#E5E7EB',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      <div style={{ width: 28, height: 28, borderRadius: 999, background: '#FFFFFF' }} />
                    </div>
                  </div>
                  <div
                    style={{
                      position: 'relative',
                      overflow: 'hidden',
                      borderRadius: isGeo ? 4 : 18,
                      background: isGeo ? '#18181B' : '#2563EB',
                      color: '#FFFFFF',
                      textAlign: 'center',
                      padding: '20px 0',
                      fontSize: 25,
                      fontWeight: 700,
                      transform: `scale(${f >= 86 && f < 91 ? 0.96 : 1})`,
                    }}
                  >
                    {f >= 86 && (
                      <div
                        style={{
                          position: 'absolute',
                          left: '50%',
                          top: '50%',
                          width: 150,
                          height: 150,
                          marginLeft: -75,
                          marginTop: -75,
                          borderRadius: 999,
                          background: 'rgba(147, 197, 253, 0.58)',
                          transform: `scale(${interpolate(applyRippleT, [0, 1], [0.3, 2.6])})`,
                          opacity: interpolate(applyRippleT, [0, 1], [0.95, 0]),
                        }}
                      />
                    )}
                    {isGeo ? 'PRIMARY_CTA_BTN' : 'Apply Reminder'}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div
            style={{
              position: 'absolute',
              transform: `translate(${iconWorldX}px, ${iconWorldY}px)`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            {clicked && f < 56 && (
              <div
                style={{
                  position: 'absolute',
                  width: 150,
                  height: 150,
                  borderRadius: 999,
                  background: isGeo ? 'rgba(24,24,27,0.2)' : 'rgba(17,24,39,0.18)',
                  transform: `scale(${interpolate(rippleT, [0, 1], [0.42, 2.1])})`,
                  opacity: interpolate(rippleT, [0, 1], [0.9, 0]),
                }}
              />
            )}
            <div
              style={{
                transformOrigin: 'center bottom',
                transform: `scale(${
                  iconBaseScale * (clicked && f < 56 ? interpolate(iconPop, [0, 1], [0.76, 1]) : iconAnticipate)
                }) rotate(${tilt}deg) scale(${sqX}, ${sqY})`,
              }}
            >
              <BookmarkClockIcon
                filled={clicked}
                showClock={true}
                size={isPortrait ? 86 : 96}
                color={inkPrimary}
                bgFill={lightCanvas}
              />
            </div>
            {morphT > 0.3 && (
              <div
                style={{
                  position: 'absolute',
                  top: isPortrait ? 155 : 190,
                  width: isPortrait ? 160 : 210,
                  height: 26,
                  borderRadius: 999,
                  background: 'rgba(24,24,27,0.22)',
                  filter: 'blur(4px)',
                  opacity: morphT * clamp01(0.85 + jumpY / 280),
                  transform: `scale(${clamp01(1 + jumpY / 260)})`,
                }}
              />
            )}
          </div>

          {f >= 102 && (
            <div
              style={{
                position: 'absolute',
                transform: `translate(${isPortrait ? 160 : 210}px, 0px) translateX(${interpolate(
                  donePop,
                  [0, 1],
                  [64, 0]
                )}px)`,
                fontFamily: activeFont.displayFamily,
                fontSize: isPortrait ? 78 : 108,
                fontWeight: 900,
                color: inkPrimary,
                opacity: clamp01(donePop * 1.4),
              }}
            >
              {isGeo ? 'DONE_STATE!' : doneText}
            </div>
          )}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  };

  // =========================================================================
  // ACT 6 (372–558f, 12.40–18.60s) & ACT 7 (558–1166f, 18.60–38.87s)
  // =========================================================================
  const renderAct6And7 = () => {
    const f = frame - 372;

    // 0–78f (12.40–15.00s): "Instagram's gonna notify you when you need that post"
    if (f < 78) {
      const whipInT = easeAESettle(clamp01(f / 14));
      const whipInX = interpolate(whipInT, [0, 1], [width * 0.48, 0]);
      const whipInBlur = (1 - whipInT) * 22;

      const gapOpen = easeOutBack(clamp01((f - 8) / 14));
      const punchT = easeAE(clamp01((f - 30) / 22));
      const punchScale = interpolate(punchT, [0, 1], [1, isPortrait ? 2.0 : 3.15]);
      const punchX = interpolate(punchT, [0, 1], [0, isPortrait ? 0 : -45]);
      const backCardBlur = interpolate(punchT, [0, 1], [0.5, 5.5]);

      const whipUpT = easeAEAccel(clamp01((f - 68) / 10));
      const whipUpY = interpolate(whipUpT, [0, 1], [0, -height * 0.95]);
      const whipUpBlur = whipUpT * 24;

      return (
        <AbsoluteFill
          style={{
            backgroundColor: lightCanvas,
            justifyContent: 'center',
            alignItems: 'center',
            overflow: 'hidden',
          }}
        >
          <svg width="0" height="0" style={{ position: 'absolute' }}>
            <defs>
              <filter id="act6-in-blur">
                <feGaussianBlur stdDeviation={`${whipInBlur.toFixed(1)} ${whipUpBlur.toFixed(1)}`} />
              </filter>
            </defs>
          </svg>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexDirection: isPortrait ? 'column' : 'row',
              gap: isPortrait ? 24 : 26,
              transform: `translate(${whipInX}px, ${whipUpY}px) scale(${punchScale}) translateX(${punchX}px)`,
              filter: whipInBlur + whipUpBlur > 0.6 ? 'url(#act6-in-blur)' : 'none',
            }}
          >
            <span style={{ fontSize: isPortrait ? 40 : 44, fontWeight: 500, color: inkPrimary }}>
              {isGeo ? 'PREFIX_TEXT' : notifyPrefix}
            </span>

            <div
              style={{
                position: 'relative',
                width: isPortrait ? 500 : 510,
                height: 112,
                transform: `scale(${Math.max(0.01, gapOpen)})`,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: isGeo ? 6 : 22,
                  background: surfaceBg,
                  border: `${isGeo ? 2 : 1}px ${isGeo ? 'dashed' : 'solid'} ${activeStyle.colors.surfaceBorder}`,
                  boxShadow: isGeo ? 'none' : '0 10px 26px rgba(15,23,42,0.08)',
                  transform: 'translateY(-24px) rotate(3.8deg) scale(0.94)',
                  opacity: 0.78,
                  filter: `blur(${backCardBlur.toFixed(1)}px)`,
                  padding: '0 22px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                }}
              >
                <AppBrandIcon size={50} isGeo={isGeo} glow={false} />
                <span style={{ fontSize: 20, fontWeight: 800, color: inkPrimary }}>
                  {isGeo ? 'APP_BACK' : appName}
                </span>
              </div>

              <div
                style={{
                  position: 'relative',
                  height: '100%',
                  borderRadius: isGeo ? 6 : 22,
                  background: surfaceBg,
                  border: `${isGeo ? 2.5 : 1}px ${isGeo ? 'dashed' : 'solid'} ${activeStyle.colors.surfaceBorder}`,
                  boxShadow: isGeo ? 'none' : '0 24px 54px rgba(15, 23, 42, 0.16)',
                  padding: '0 22px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                }}
              >
                <AppBrandIcon size={60} isGeo={isGeo} glow={false} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 22, fontWeight: 800, color: inkPrimary }}>
                      {isGeo ? 'APP_NOTIFY' : appName}
                    </span>
                    <span style={{ fontSize: 16, color: inkMuted }}>now</span>
                  </div>
                  <div style={{ fontSize: 20, color: inkMuted, marginTop: 4 }}>
                    {isGeo ? 'SLOT.NOTIFICATION_BODY' : notifyCardBody}
                  </div>
                </div>
              </div>
            </div>

            <span style={{ fontSize: isPortrait ? 40 : 44, fontWeight: 500, color: inkPrimary }}>
              {isGeo ? 'SUFFIX' : notifySuffix}
            </span>
          </div>
        </AbsoluteFill>
      );
    }

    // 78–794f (15.00–38.87s) 完整 1:1 还原后半段连续镜头调度：
    // sf=0..30   (15.00–16.00s): Card 1 [ That reference ] 顺滑入场微漂移
    // sf=30..78  (16.00–17.60s): 80/80 S-curve 丝滑滚入 Card 2 [ That tutorial ]
    // sf=78..112 (17.60–18.73s): 刻意减速 [ Orrrrr... ] → 切 [ that photo of her? ]
    // sf=112..270(18.73–24.00s): ★原片核心情感运镜 1：5.3s 持续缓缓下沉推近（1.0→1.18x, panY 0→-68px）+ 暗角柔暗，让观众沉入暖金背影！
    // sf=270..332(24.00–26.07s): ★原片核心反转运镜 2：镜头突然反向上摇 + 放大（1.18→1.76x, panY -68→+270px）揭晓 "Every day ( forever )"！
    // sf=332..474(26.07–30.80s): ★原片核心收束运镜 3：继续缓慢推进（1.76→1.94x）+ 聚光灯持续收紧压暗 + 荧光手写 "Forever?" 逐笔绘出！
    // sf=474..716(30.80–38.87s): 柔和淡黑 → MADE BY A HUMAN / @mosycreate 随钢琴衰减！
    const sf = f - 78;
    const cardW = isPortrait ? 920 : 1220;
    const cardH = isPortrait ? 940 : 840;
    const cardPitch = cardH + 56;

    const feedEnterT = easeAESettle(clamp01(sf / 14));
    const feedEnterY = interpolate(feedEnterT, [0, 1], [height * 0.45, 0]);
    const scroll1 = easeAE(clamp01((sf - 28) / 22));
    const scroll2 = easeAE(clamp01((sf - 76) / 38));

    // 三段连续情感摄像机调度（绝不冻死！）
    const sinkT = Easing.bezier(0.35, 0, 0.65, 1)(clamp01((sf - 112) / 158));   // 18.73–24.00s 缓缓下沉推入人像
    const revealT = easeAE(clamp01((sf - 270) / 62));                           // 24.00–26.07s 反向上摇 + 放大揭晓 Every day (forever)
    const finalPushT = Easing.linear(clamp01((sf - 332) / 142));                // 26.07–30.80s 持续微推收紧聚光灯

    const emoScale =
      interpolate(sinkT, [0, 1], [1.0, isPortrait ? 1.14 : 1.18]) *
      interpolate(revealT, [0, 1], [1.0, isPortrait ? 1.34 : 1.50]) *
      interpolate(finalPushT, [0, 1], [1.0, 1.10]);

    const emoPanY =
      interpolate(sinkT, [0, 1], [0, isPortrait ? -52 : -68]) +
      interpolate(revealT, [0, 1], [0, isPortrait ? 285 : 335]) +
      interpolate(finalPushT, [0, 1], [0, isPortrait ? 26 : 34]);

    // 前三卡期间持续微小呼吸，避免任何帧僵死
    const feedDrift = sf < 112 ? sf * -0.25 : 0;
    const feedY = feedEnterY - scroll1 * cardPitch - scroll2 * cardPitch + feedDrift;
    const vBlur =
      (1 - feedEnterT) * 20 +
      Math.sin(scroll1 * Math.PI) * 18 +
      Math.sin(scroll2 * Math.PI) * 12;

    // 暗角分两段：18.73–24.0s 柔和压暗氛围（0→0.52），25.0–30.5s 紧收聚光灯（0.52→1.0）
    const moodyVignette = sinkT * 0.52 * (1 - revealT);
    const spotT = easeAESettle(clamp01((sf - 305) / 42));
    const spotTighten = interpolate(finalPushT, [0, 1], [0, 1]);
    // [ that photo of her? ] 字幕在反向上摇时平滑淡出
    const photoTagOpacity = 1 - clamp01((sf - 266) / 18);
    // 手写 Forever? 在 26.4s (sf=342) 同步耳语绘出
    const doodleDraw = clamp01((sf - 342) / 36);
    // 30.2–31.3s 柔和压黑进入署名卡
    const finaleFade = easeAE(clamp01((sf - 458) / 28));
    const creditTextOpacity = interpolate(sf, [486, 518, 660, 710], [0, 1, 1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    const cardMediaFiles = [
      't02-assets/ref_grass.jpg',
      't02-assets/ae_tutorial.jpg',
      't02-assets/her_photo.jpg',
    ];

    return (
      <AbsoluteFill
        style={{
          backgroundColor: lightCanvas,
          justifyContent: 'center',
          alignItems: 'center',
          overflow: 'hidden',
        }}
      >
        <svg width="0" height="0" style={{ position: 'absolute' }}>
          <defs>
            <filter id="act6-vblur">
              <feGaussianBlur stdDeviation={`0 ${vBlur.toFixed(1)}`} />
            </filter>
          </defs>
        </svg>

        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            transform: `scale(${emoScale}) translateY(${emoPanY}px)`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: isPortrait ? 290 : 100,
              display: 'flex',
              flexDirection: 'column',
              gap: 56,
              transform: `translateY(${feedY}px)`,
              filter: vBlur > 0.6 ? 'url(#act6-vblur)' : 'none',
            }}
          >
            {feedItems.map((item, idx) => (
              <div
                key={idx}
                style={{
                  width: cardW,
                  height: cardH,
                  background: surfaceBg,
                  borderRadius: isGeo ? 8 : 30,
                  border: `${isGeo ? 2.5 : 1}px ${isGeo ? 'dashed' : 'solid'} ${activeStyle.colors.surfaceBorder}`,
                  boxShadow: isGeo ? 'none' : '0 24px 60px rgba(15, 23, 42, 0.12)',
                  padding: 30,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 20,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 999,
                        background: isGeo
                          ? '#E4E4E7'
                          : idx === 2
                          ? '#09090B'
                          : 'linear-gradient(135deg, #F97316, #E1306C)',
                        border: isGeo ? '2px dashed #18181B' : 'none',
                      }}
                    />
                    <div>
                      <div style={{ fontSize: 28, fontWeight: 800, color: inkPrimary }}>
                        {isGeo ? `ITEM_${idx + 1}.HANDLE` : item.handle}
                      </div>
                      <div style={{ fontSize: 22, color: inkMuted }}>
                        Reminder time:{' '}
                        <strong style={{ color: inkPrimary }}>
                          {isGeo ? `REMINDER_TIME_${idx + 1}` : item.reminderLabel}
                        </strong>
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: '10px 24px',
                      borderRadius: 12,
                      border: `1.5px ${isGeo ? 'dashed' : 'solid'} ${inkPrimary}33`,
                      fontSize: 20,
                      fontWeight: 700,
                      color: inkPrimary,
                    }}
                  >
                    Follow
                  </div>
                </div>

                {/* 真实高清卡内照片（geo 模式自动退化为纯线框白模占位框） */}
                <div
                  style={{
                    flex: 1,
                    borderRadius: isGeo ? 6 : 22,
                    overflow: 'hidden',
                    border: isGeo ? '2px dashed #18181B' : 'none',
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: isGeo ? '#F4F4F5' : '#09090B',
                  }}
                >
                  {!isGeo && (
                    <Img
                      src={staticFile(cardMediaFiles[idx])}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  )}
                  <span
                    style={{
                      position: 'absolute',
                      bottom: 26,
                      padding: '10px 24px',
                      borderRadius: 12,
                      background: isGeo ? '#FFFFFF' : 'rgba(0,0,0,0.62)',
                      color: isGeo ? '#18181B' : '#FFFFFF',
                      border: isGeo ? '1.5px dashed #18181B' : 'none',
                      fontFamily: activeFont.monoFamily,
                      fontSize: 24,
                      fontWeight: 700,
                      opacity: idx === 2 ? photoTagOpacity : 1,
                    }}
                  >
                    {isGeo
                      ? `[ FEED_SLOT_${idx + 1} ]`
                      : idx === 2 && sf < 108
                      ? '[ Orrrrr... ]'
                      : `[ ${item.tagLabel} ]`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </AbsoluteFill>

        {/* 阶段 1 氛围柔暗角（18.7–24.0s 随下沉缓缓收暗） */}
        {moodyVignette > 0.01 && !isGeo && (
          <AbsoluteFill
            style={{
              pointerEvents: 'none',
              opacity: moodyVignette,
              background:
                'radial-gradient(ellipse 68% 64% at 50% 52%, transparent 32%, rgba(0,0,0,0.92) 100%)',
            }}
          />
        )}

        {/* 阶段 2 自然圆形暗角聚光灯（25.0–30.8s 持续收紧） */}
        {spotT > 0.01 && (
          <AbsoluteFill
            style={{
              pointerEvents: 'none',
              opacity: spotT,
              background: isGeo
                ? 'radial-gradient(ellipse 46% 24% at 45% 34%, transparent 0%, rgba(24,24,27,0.52) 100%)'
                : `radial-gradient(ellipse ${Math.round(50 - spotTighten * 10)}% ${Math.round(
                    32 - spotTighten * 8
                  )}% at 44% 34%, transparent 12%, rgba(0,0,0,0.90) 68%, rgba(0,0,0,0.99) 100%)`,
            }}
          />
        )}

        {/* 耳语 "Forever?" 霓虹黄手写笔触 */}
        {doodleDraw > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: isPortrait ? 130 : 380,
              top: isPortrait ? 680 : 455,
              transform: 'rotate(-7deg)',
              pointerEvents: 'none',
            }}
          >
            <HandDrawnCallout
              kind="forever"
              progress={doodleDraw}
              color={isGeo ? '#18181B' : '#FDE047'}
              glowColor={isGeo ? undefined : 'rgba(250, 204, 21, 0.92)'}
              scale={isPortrait ? 1.3 : 1.5}
            />
          </div>
        )}

        {/* 结尾纯黑极简署名（31.0–38.87s） */}
        {finaleFade > 0.01 && (
          <AbsoluteFill
            style={{
              backgroundColor: isGeo ? '#F4F4F5' : '#000000',
              opacity: finaleFade,
              justifyContent: 'center',
              alignItems: 'center',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div style={{ opacity: creditTextOpacity, textAlign: 'center' }}>
              <div
                style={{
                  fontFamily: activeFont.displayFamily,
                  fontSize: isPortrait ? 46 : 56,
                  fontWeight: 900,
                  letterSpacing: '0.06em',
                  color: isGeo ? '#18181B' : '#FFFFFF',
                }}
              >
                {isGeo ? 'FINALE_CREDIT_TITLE' : 'MADE BY A HUMAN'}
              </div>
              <div style={{ fontSize: 24, color: isGeo ? '#52525B' : '#A1A1AA', marginTop: 8 }}>
                {isGeo ? '@CREATOR_HANDLE' : '@mosycreate'}
              </div>
            </div>
            <div
              style={{
                position: 'absolute',
                bottom: isPortrait ? 120 : 80,
                fontSize: 19,
                color: isGeo ? '#71717A' : '#52525B',
                opacity: creditTextOpacity,
              }}
            >
              {isGeo ? 'SLOT.DISCLAIMER_FOOTNOTE' : `An unofficial concept for ${appName}`}
            </div>
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    );
  };

  return (
    <AbsoluteFill style={{ fontFamily: activeFont.bodyFamily, overflow: 'hidden' }}>
      {/* 1:1 帧同步原片音轨（口播 + 鼓点停顿 + 拟音 + 钢琴独奏） */}
      <Audio src={staticFile('t02-assets/orig-audio.wav')} />

      {frame < 131 && renderAct1And2()}
      {frame >= 131 && frame < 192 && renderAct3()}
      {frame >= 192 && frame < 240 && renderAct4()}
      {frame >= 240 && frame < 372 && renderAct5()}
      {frame >= 372 && renderAct6And7()}

      {isGeo && (
        <div
          style={{
            position: 'absolute',
            top: isPortrait ? 46 : 26,
            left: 36,
            right: 36,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '10px 18px',
            borderRadius: 6,
            background: 'rgba(255,255,255,0.92)',
            border: '1.5px solid #18181B',
            fontFamily: activeFont.monoFamily,
            fontSize: isPortrait ? 15 : 16,
            color: '#18181B',
            pointerEvents: 'none',
          }}
        >
          <span>{`WHITE-BOX v6 · ${actLabel}`}</span>
          <span>{`${width}×${height} · F${String(frame).padStart(4, '0')}/1166`}</span>
        </div>
      )}
    </AbsoluteFill>
  );
};
