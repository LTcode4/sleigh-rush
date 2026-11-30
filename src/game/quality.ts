import type { MessageKey } from 'src/i18n';

export type QualityTier = 'high' | 'mid' | 'low';

export interface QualitySettings {
  tier: QualityTier;
  pixelSize: number;
  treeCount: number;
  snowCount: number;
  fpsCap: number;
}

const PRESETS: Record<QualityTier, Omit<QualitySettings, 'tier'>> = {
  high: { pixelSize: 2, treeCount: 56, snowCount: 90, fpsCap: 0 },
  mid: { pixelSize: 2.5, treeCount: 40, snowCount: 50, fpsCap: 0 },
  low: { pixelSize: 3.2, treeCount: 24, snowCount: 0, fpsCap: 30 },
};

export const TIER_LABEL: Record<QualityTier, MessageKey> = {
  high: 'quality.high',
  mid: 'quality.mid',
  low: 'quality.low',
};

interface NavigatorExt extends Navigator {
  deviceMemory?: number;
}

function hasWebGL2(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    const ok = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

export function buildSettings(tier: QualityTier): QualitySettings {
  return { tier, ...PRESETS[tier] };
}

export interface DetectResult {
  settings: QualitySettings;
  webgl2: boolean;
}

export function detectQuality(): DetectResult {
  const nav = navigator as NavigatorExt;
  const webgl2 = hasWebGL2();

  const forced = new URLSearchParams(window.location.search).get('quality');
  if (forced === 'high' || forced === 'mid' || forced === 'low') {
    return { settings: buildSettings(forced), webgl2 };
  }

  const cores = nav.hardwareConcurrency || 4;
  const memory = nav.deviceMemory;
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(nav.userAgent);
  const shortSide = Math.min(window.screen.width, window.screen.height) * window.devicePixelRatio;

  let tier: QualityTier = 'mid';
  if ((memory !== undefined && memory <= 2) || cores <= 4 || shortSide < 720) {
    tier = 'low';
  } else if ((!isMobile || cores >= 6) && (memory === undefined || memory >= 4)) {
    tier = 'high';
  }

  return { settings: buildSettings(tier), webgl2 };
}

export function degrade(settings: QualitySettings): boolean {
  if (settings.pixelSize >= 4) return false;
  settings.pixelSize = Math.min(4, settings.pixelSize * 1.25);
  settings.snowCount = 0;
  return true;
}
