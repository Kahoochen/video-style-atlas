export type RenderMode = 'styled' | 'geometric';

export interface FontToken {
  id: string;
  name: string;
  version: string;
  category: string;
  tags: string[];
  displayFamily: string;
  bodyFamily: string;
  monoFamily: string;
  displayWeight: number;
  letterSpacing: string;
  usage: string;
}

export interface BackgroundToken {
  id: string;
  name: string;
  version: string;
  category: string;
  tags: string[];
  baseColor: string;
  gridColor: string;
  accentGlow: string;
  pattern: 'grid' | 'dots' | 'paper' | 'axis';
  usage: string;
}

export interface StyleToken {
  id: string;
  name: string;
  version: string;
  category: string;
  tags: string[];
  defaultFontId: string;
  defaultBackgroundId: string;
  colors: {
    canvas: string;
    surface: string;
    surfaceBorder: string;
    textPrimary: string;
    textSecondary: string;
    accent: string;
    accentSoft: string;
  };
  effects: {
    glowStrength: number;
    cardRadius: number;
    cardShadow: string;
    barrelHint: boolean;
  };
  usage: string;
}

export interface StationItem {
  kicker: string;
  title: string;
  metric: string;
  body: string;
}

export type DiagonalWhipCardProps = {
  mode: RenderMode;
  styleId: string;
  fontId?: string;
  backgroundId?: string;
  brandTag: string;
  stations: StationItem[];
};
