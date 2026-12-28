import React from 'react';
import { AbsoluteFill } from 'remotion';
import { BackgroundToken } from '../types';

export const BACKGROUNDS_LIBRARY: Record<string, BackgroundToken> = {
  'bg-dark-grid': {
    id: 'bg-dark-grid',
    name: '暗黑工程网格 · Dark Grid',
    version: '1.0.0',
    category: '暗黑空间',
    tags: ['细网格', '暗角聚光', '世界画布'],
    baseColor: '#09090B',
    gridColor: 'rgba(255, 255, 255, 0.05)',
    accentGlow: 'rgba(255, 90, 0, 0.16)',
    pattern: 'grid',
    usage: '用于暗黑 3D 时间轴与世界画布底图，提供空间参照而不抢前景。',
  },
  'bg-paper-grain': {
    id: 'bg-paper-grain',
    name: '暖纸细纹画布 · Editorial Paper',
    version: '1.0.0',
    category: '浅色人文',
    tags: ['暖米纸', '细格线', '温和阅读'],
    baseColor: '#FAF7F2',
    gridColor: 'rgba(122, 79, 43, 0.07)',
    accentGlow: 'rgba(217, 163, 106, 0.14)',
    pattern: 'paper',
    usage: '用于暖纸杂志风格与人文知识科普。',
  },
  'bg-cyber-dots': {
    id: 'bg-cyber-dots',
    name: '实验室微点阵 · Cyber Dots',
    version: '1.0.0',
    category: '硬核科技',
    tags: ['纯黑点阵', '青蓝光晕', 'AI科普'],
    baseColor: '#030712',
    gridColor: 'rgba(34, 211, 238, 0.14)',
    accentGlow: 'rgba(34, 211, 238, 0.16)',
    pattern: 'dots',
    usage: '用于 AI 算法可视化、代码动效与深色科技演示。',
  },
  'bg-wireframe-axis': {
    id: 'bg-wireframe-axis',
    name: '白模坐标标尺 · Wireframe Axis',
    version: '1.0.0',
    category: '几何白模',
    tags: ['白模专用', '安全区标尺', '中性灰'],
    baseColor: '#F4F4F5',
    gridColor: 'rgba(24, 24, 27, 0.10)',
    accentGlow: 'transparent',
    pattern: 'axis',
    usage: '仅用于去风格几何白模版，验证构图、镜头坐标与横竖屏安全区。',
  },
  'bg-saas-light-studio': {
    id: 'bg-saas-light-studio',
    name: '极简产品浅灰幕 · SaaS Light Studio',
    version: '1.0.0',
    category: '产品演示',
    tags: ['浅灰白幕', '微弱暗角', 'UI聚焦'],
    baseColor: '#F2F2F4',
    gridColor: 'rgba(17, 24, 39, 0.035)',
    accentGlow: 'rgba(225, 48, 108, 0.06)',
    pattern: 'paper',
    usage: '用于软件微交互与产品概念片，提供高对比极简浅底衬托 UI 控件与阴影层次。',
  },
};

export const BackgroundLayer: React.FC<{
  bg: BackgroundToken;
  cameraX: number;
  cameraY: number;
  watermark: string;
}> = ({ bg, cameraX, cameraY, watermark }) => {
  const offsetX = (-cameraX * 0.35) % 80;
  const offsetY = (-cameraY * 0.35) % 80;

  const patternStyle: React.CSSProperties =
    bg.pattern === 'dots'
      ? {
          backgroundImage: `radial-gradient(${bg.gridColor} 1.6px, transparent 1.6px)`,
          backgroundSize: '42px 42px',
          backgroundPosition: `${offsetX}px ${offsetY}px`,
        }
      : {
          backgroundImage: `linear-gradient(to right, ${bg.gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${bg.gridColor} 1px, transparent 1px)`,
          backgroundSize: '64px 64px',
          backgroundPosition: `${offsetX}px ${offsetY}px`,
        };

  return (
    <AbsoluteFill style={{ backgroundColor: bg.baseColor, overflow: 'hidden' }}>
      <AbsoluteFill style={patternStyle} />
      {bg.accentGlow !== 'transparent' && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 42%, ${bg.accentGlow} 0%, transparent 62%)`,
          }}
        />
      )}
      {/* 极淡背景水印字墙（世界画布参照） */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          pointerEvents: 'none',
          opacity: bg.pattern === 'axis' ? 0.08 : 0.045,
          transform: `translate(${-cameraX * 0.15}px, ${-cameraY * 0.15}px)`,
        }}
      >
        <div
          style={{
            fontSize: 180,
            fontWeight: 900,
            letterSpacing: '0.12em',
            color: bg.pattern === 'paper' || bg.pattern === 'axis' ? '#18181B' : '#FFFFFF',
            whiteSpace: 'nowrap',
            userSelect: 'none',
          }}
        >
          {watermark}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
