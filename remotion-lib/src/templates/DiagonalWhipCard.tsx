import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BACKGROUNDS_LIBRARY, BackgroundLayer } from '../backgrounds';
import { FONTS_LIBRARY } from '../fonts';
import { GEOMETRIC_WIREFRAME_STYLE, STYLES_LIBRARY } from '../styles';
import { DiagonalWhipCardProps } from '../types';

/**
 * 动效模板 #01：世界画布 × 斜向运镜三站卡片漫游（DiagonalWhipCard）
 *
 * 严格遵循解耦原则：
 * - 本组件只负责：世界画布坐标、02 倾斜摆放 (TILT.Y=11°)、04 斜向运镜 (0.75s 先拉远再斜推 + 8° 弧线 S-curve)、
 *   07 背景虚化退后 (Scale 94% / Blur 4px / Brightness 55%)、水平方向模糊甩入交错时序与横竖屏自适应。
 * - 永久剔除第 5 点「缓慢推进」：落位后稳态锚定，不做无意义持续缩放漂移。
 * - mode="geometric" 直接复用同一套运动数学，输出去风格几何白模校验版。
 */
export const DiagonalWhipCard: React.FC<DiagonalWhipCardProps> = ({
  mode,
  styleId,
  fontId,
  backgroundId,
  brandTag,
  stations,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isPortrait = height > width;
  const isGeo = mode === 'geometric';

  // 风格与依赖绑定（几何白模模式强制切换至去风格白模 Token）
  const activeStyle = isGeo
    ? GEOMETRIC_WIREFRAME_STYLE
    : STYLES_LIBRARY[styleId] || STYLES_LIBRARY['style-pablo-dark-orange'];
  const activeFont =
    FONTS_LIBRARY[isGeo ? activeStyle.defaultFontId : fontId || activeStyle.defaultFontId] ||
    FONTS_LIBRARY['font-grotesque-cn'];
  const activeBg =
    BACKGROUNDS_LIBRARY[
      isGeo ? activeStyle.defaultBackgroundId : backgroundId || activeStyle.defaultBackgroundId
    ] || BACKGROUNDS_LIBRARY['bg-dark-grid'];

  // 时序参数：每站停留 60 帧 (2.0s)，站间斜向运镜 22 帧 (0.73s，严格落在 0.6–0.9s 规范内)
  const holdFrames = 60;
  const moveFrames = 22;
  const cycleFrames = holdFrames + moveFrames;

  // 世界画布三站坐标（横竖屏自适应间距）
  const stepX = isPortrait ? 920 : 1380;
  const stepY = isPortrait ? 520 : 420;
  const coords = stations.map((_, idx) => ({
    x: idx * stepX,
    y: idx % 2 === 0 ? 0 : stepY,
  }));

  // 计算当前摄像机位置 + 04 斜向运镜（先拉远再斜推 + 8° 弧线绕行，S-curve）
  const segIndex = Math.min(stations.length - 1, Math.floor(frame / cycleFrames));
  const localFrame = frame - segIndex * cycleFrames;
  const isTransitioning = segIndex < stations.length - 1 && localFrame >= holdFrames;
  const transT = isTransitioning ? (localFrame - holdFrames) / moveFrames : 0;
  const easedT = Easing.bezier(0.42, 0, 0.2, 1)(Math.max(0, Math.min(1, transT)));

  const fromPos = coords[segIndex] || { x: 0, y: 0 };
  const toPos = coords[Math.min(stations.length - 1, segIndex + 1)] || fromPos;

  const camX = interpolate(easedT, [0, 1], [fromPos.x, toPos.x]);
  const camY = interpolate(easedT, [0, 1], [fromPos.y, toPos.y]);

  // 04 斜向运镜特征：过渡中段先轻微拉远至 0.88，再推回 1.0；并附加 8° 弧线偏航
  const camZoom = isTransitioning
    ? 1 - Math.sin(transT * Math.PI) * 0.12
    : 1;
  const camYaw = isTransitioning
    ? Math.sin(transT * Math.PI) * 8.5 * (segIndex % 2 === 0 ? 1 : -1)
    : 0;
  // 过渡高峰期叠加微弱方向运动模糊
  const transBlur = isTransitioning ? Math.sin(transT * Math.PI) * 3.5 : 0;

  const cardWidth = isPortrait ? 860 : 1080;
  const cardPadding = isPortrait ? '56px 52px' : '52px 64px';

  return (
    <AbsoluteFill style={{ overflow: 'hidden', fontFamily: activeFont.bodyFamily }}>
      <BackgroundLayer
        bg={activeBg}
        cameraX={camX}
        cameraY={camY}
        watermark={isGeo ? 'WIREFRAME · MOTION' : brandTag}
      />

      {/* 世界画布 3D 舞台 */}
      <AbsoluteFill
        style={{
          perspective: 1400,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 0,
            height: 0,
            transformStyle: 'preserve-3d',
            transform: `scale(${camZoom}) rotateY(${camYaw}deg) translate3d(${-camX}px, ${-camY}px, 0px)`,
            filter: transBlur > 0.2 ? `blur(${transBlur.toFixed(1)}px)` : 'none',
          }}
        >
          {/* 世界画布连接虚线（站点路由线） */}
          <svg
            style={{
              position: 'absolute',
              left: -200,
              top: -400,
              width: stepX * stations.length + 600,
              height: stepY + 1200,
              overflow: 'visible',
              pointerEvents: 'none',
            }}
          >
            {coords.slice(0, -1).map((c, i) => {
              const next = coords[i + 1];
              return (
                <line
                  key={i}
                  x1={c.x + 200}
                  y1={c.y + 400}
                  x2={next.x + 200}
                  y2={next.y + 400}
                  stroke={activeStyle.colors.accent}
                  strokeOpacity={isGeo ? 0.55 : 0.35}
                  strokeWidth={3}
                  strokeDasharray="12 10"
                />
              );
            })}
          </svg>

          {/* 渲染每个站点卡片 */}
          {stations.map((st, idx) => {
            const pos = coords[idx];
            const cardStart = idx * cycleFrames;
            const relFrame = frame - cardStart;

            // 07 背景虚化规范：已讲过的旧站点退后至 Scale 94% / Blur 4px / Brightness 55%
            const isPast = idx < segIndex || (idx === segIndex && isTransitioning && transT > 0.45);
            const recedeProgress = isPast ? 1 : 0;
            const cardScale = interpolate(recedeProgress, [0, 1], [1, 0.94]);
            const cardBlur = interpolate(recedeProgress, [0, 1], [0, 4]);
            const cardBright = interpolate(recedeProgress, [0, 1], [1, 0.55]);

            // 交错弹性甩入（Staggered Whip-In + Spring Overshoot）
            const enterSpring = spring({
              frame: Math.max(0, relFrame),
              fps,
              config: { damping: 14, stiffness: 190, mass: 0.8 },
            });
            const titleSpring = spring({
              frame: Math.max(0, relFrame - 4),
              fps,
              config: { damping: 15, stiffness: 210, mass: 0.75 },
            });
            const metricSpring = spring({
              frame: Math.max(0, relFrame - 9),
              fps,
              config: { damping: 14, stiffness: 180, mass: 0.85 },
            });

            const whipX = interpolate(titleSpring, [0, 1], [-110, 0]);
            const whipBlur = interpolate(titleSpring, [0, 0.6, 1], [10, 2, 0]);
            const metricScale = interpolate(metricSpring, [0, 1], [0.82, 1]);

            // 02 倾斜摆放：左右偏转 10°、上下俯仰 4°
            const tiltY = idx % 2 === 0 ? -10 : 10;
            const tiltX = 4;

            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: pos.x - cardWidth / 2,
                  top: pos.y - (isPortrait ? 310 : 250),
                  width: cardWidth,
                  padding: cardPadding,
                  background: activeStyle.colors.surface,
                  border: `${isGeo ? 2.5 : 1.5}px ${isGeo ? 'dashed' : 'solid'} ${activeStyle.colors.surfaceBorder}`,
                  borderRadius: activeStyle.effects.cardRadius,
                  boxShadow: activeStyle.effects.cardShadow,
                  transform: `scale(${cardScale * interpolate(enterSpring, [0, 1], [0.92, 1])}) rotateY(${tiltY}deg) rotateX(${tiltX}deg)`,
                  filter: `blur(${cardBlur}px) brightness(${cardBright})`,
                  opacity: relFrame < -18 ? 0.25 : 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: isPortrait ? 26 : 20,
                }}
              >
                {/* 顶部 Kicker + 站号 */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '8px 18px',
                      borderRadius: isGeo ? 4 : 999,
                      background: activeStyle.colors.accentSoft,
                      color: activeStyle.colors.accent,
                      border: isGeo ? `1.5px solid ${activeStyle.colors.accent}` : 'none',
                      fontSize: isPortrait ? 24 : 22,
                      fontWeight: 700,
                      fontFamily: activeFont.monoFamily,
                    }}
                  >
                    {isGeo ? `SLOT.KICKER_${idx + 1}` : st.kicker}
                  </span>
                  <span
                    style={{
                      fontFamily: activeFont.monoFamily,
                      fontSize: 22,
                      color: activeStyle.colors.textSecondary,
                    }}
                  >
                    STATION 0{idx + 1} / 0{stations.length}
                  </span>
                </div>

                {/* 主标题：横向方向模糊甩入 */}
                <div
                  style={{
                    fontFamily: activeFont.displayFamily,
                    fontWeight: activeFont.displayWeight,
                    letterSpacing: activeFont.letterSpacing,
                    fontSize: isPortrait ? 68 : 64,
                    lineHeight: 1.18,
                    color: activeStyle.colors.textPrimary,
                    transform: `translateX(${whipX}px)`,
                    filter: whipBlur > 0.2 ? `blur(${whipBlur.toFixed(1)}px)` : 'none',
                    textShadow:
                      activeStyle.effects.glowStrength > 0
                        ? `0 0 ${activeStyle.effects.glowStrength}px ${activeStyle.colors.accentSoft}`
                        : 'none',
                  }}
                >
                  {isGeo ? `[ 几何占位标题 #${idx + 1} ]` : st.title}
                </div>

                {/* 核心指标条 */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                    padding: '18px 24px',
                    borderRadius: isGeo ? 4 : 14,
                    background: activeStyle.colors.accentSoft,
                    borderLeft: `6px solid ${activeStyle.colors.accent}`,
                    transform: `scale(${metricScale})`,
                    transformOrigin: 'left center',
                  }}
                >
                  <span
                    style={{
                      fontFamily: activeFont.monoFamily,
                      fontSize: isPortrait ? 44 : 40,
                      fontWeight: 800,
                      color: activeStyle.colors.accent,
                    }}
                  >
                    {isGeo ? `0${idx + 1}.METRIC` : st.metric}
                  </span>
                  <span
                    style={{
                      fontSize: isPortrait ? 28 : 26,
                      color: activeStyle.colors.textSecondary,
                      lineHeight: 1.4,
                    }}
                  >
                    {isGeo ? '去风格运动骨架占位区 · 仅验证时序/缓动/景深' : st.body}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* 顶部/底部遥测 HUD（几何白模模式显示完整运动参数） */}
      <div
        style={{
          position: 'absolute',
          top: isPortrait ? 56 : 34,
          left: 44,
          right: 44,
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: activeFont.monoFamily,
          fontSize: 18,
          color: activeStyle.colors.textSecondary,
          opacity: isGeo ? 0.9 : 0.55,
        }}
      >
        <span>
          {isGeo
            ? `MODE: GEOMETRIC WHITE-BOX | ${width}×${height} | TILT.Y ±10° | DOLLY 0.73s`
            : `${brandTag} · ${activeStyle.name}`}
        </span>
        <span>
          CAM ({Math.round(camX)}, {Math.round(camY)}) · YAW {camYaw.toFixed(1)}°
        </span>
      </div>
    </AbsoluteFill>
  );
};
