import React from 'react';
import { Composition } from 'remotion';
import { DiagonalWhipCard } from './templates/DiagonalWhipCard';
import { DiagonalWhipCardProps } from './types';

const SAMPLE_STATIONS = [
  {
    kicker: '01 · 空间架构',
    title: '所有镜头铺在一张世界画布',
    metric: '0 硬切',
    body: '单台虚拟摄像机按路线漫游，告别割裂的 PPT 翻页。',
  },
  {
    kicker: '02 · 斜向运镜',
    title: '先拉远蓄势，再沿弧线斜推',
    metric: '0.73s',
    body: '多绕 8.5° 偏航角 + S 型缓动曲线，丝滑切换视觉重心。',
  },
  {
    kicker: '03 · 动效解耦',
    title: '同一套运动代码，一键换风格',
    metric: '4 库联动',
    body: '复刻源码与几何白模同源，换配色字体无需重写动效。',
  },
];

// 演示「用户提供新口播 + 指定新风格（暖纸杂志棕）」直接复用同一套运动源码
const RESTYLED_KOUBO_STATIONS = [
  {
    kicker: '口播第 1 幕',
    title: '为什么你的口播总像 PPT？',
    metric: '3 个病根',
    body: '正面平铺、画面死停、卡片硬切，三者叠加立刻劝退观众。',
  },
  {
    kicker: '口播第 2 幕',
    title: '把动效和风格彻底拆开管理',
    metric: '100% 复用',
    body: '运动代码管镜头与缓动，风格库管色板字体，直接调用不重写。',
  },
  {
    kicker: '口播第 3 幕',
    title: '同一套斜向运镜秒变暖纸风',
    metric: '横竖屏通用',
    body: '无需重排时间轴，一套源码同时输出 9:16 竖屏与 16:9 横屏。',
  },
];

const DURATION = 224; // 3 stations * 60 hold + 2 transitions * 22 move = 224 frames (~7.5s @ 30fps)

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* 1. 复刻原版（暗黑炽焰橙）— 竖屏 9:16 */}
      <Composition
        id="DiagonalWhipCard-Styled-Vertical"
        component={DiagonalWhipCard}
        durationInFrames={DURATION}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          mode: 'styled',
          styleId: 'style-pablo-dark-orange',
          brandTag: 'MOTION ATLAS',
          stations: SAMPLE_STATIONS,
        } satisfies DiagonalWhipCardProps}
      />

      {/* 2. 同代码去风格几何白模版 — 竖屏 9:16 */}
      <Composition
        id="DiagonalWhipCard-Geo-Vertical"
        component={DiagonalWhipCard}
        durationInFrames={DURATION}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          mode: 'geometric',
          styleId: 'style-pablo-dark-orange',
          brandTag: 'WIREFRAME',
          stations: SAMPLE_STATIONS,
        } satisfies DiagonalWhipCardProps}
      />

      {/* 3. 复刻原版（暗黑炽焰橙）— 横屏 16:9 */}
      <Composition
        id="DiagonalWhipCard-Styled-Horizontal"
        component={DiagonalWhipCard}
        durationInFrames={DURATION}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          mode: 'styled',
          styleId: 'style-pablo-dark-orange',
          brandTag: 'MOTION ATLAS',
          stations: SAMPLE_STATIONS,
        } satisfies DiagonalWhipCardProps}
      />

      {/* 4. 同代码去风格几何白模版 — 横屏 16:9 */}
      <Composition
        id="DiagonalWhipCard-Geo-Horizontal"
        component={DiagonalWhipCard}
        durationInFrames={DURATION}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          mode: 'geometric',
          styleId: 'style-pablo-dark-orange',
          brandTag: 'WIREFRAME',
          stations: SAMPLE_STATIONS,
        } satisfies DiagonalWhipCardProps}
      />

      {/* 5. 换风格调用验证：同一套运动代码 + 暖纸杂志棕风格 + 新口播文案 */}
      <Composition
        id="DiagonalWhipCard-Restyled-Vertical"
        component={DiagonalWhipCard}
        durationInFrames={DURATION}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          mode: 'styled',
          styleId: 'style-editorial-cream',
          brandTag: 'EDITORIAL',
          stations: RESTYLED_KOUBO_STATIONS,
        } satisfies DiagonalWhipCardProps}
      />
    </>
  );
};
