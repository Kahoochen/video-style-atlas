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

export interface SaasFeedItem {
  handle: string;
  reminderLabel: string;
  caption: string;
  tagLabel: string;
  likes: string;
  comments: string;
  accentColor: string;
}

export type SaasMicroUiProps = {
  mode: RenderMode;
  styleId: string;
  fontId?: string;
  backgroundId?: string;
  appName: string;
  heroBadge: string;
  doodleLike: string;
  doodleSave: string;
  darkHookLine: string;
  darkLosePrefix: string;
  sweepWords: string;
  sweepEndWord: string;
  whatIfPrefix: string;
  featureName: string;
  reminderMonth: string;
  reminderDay: string;
  reminderTime: string;
  doneText: string;
  notifyPrefix: string;
  notifyCardBody: string;
  notifySuffix: string;
  feedItems: [SaasFeedItem, SaasFeedItem, SaasFeedItem];
  spotlightDoodle: string;
};
