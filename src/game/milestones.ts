import { locale } from 'src/i18n';
import {
  CHEETAH_ART,
  EARTH_ART,
  LIUQIU_ART,
  MOON_LANDING_ART,
  PARKER_ART,
  PENGHU_ART,
  SUN_ART,
  TAIWAN_ART,
  USA_ART,
} from './milestone-art';

export const MAGIC_KMH_START = 50;
export const MAGIC_GROWTH = 0.0685;
export const MAGIC_KMH_TOP = 690000;

export const magicKmh = (t: number) => MAGIC_KMH_START * Math.exp(MAGIC_GROWTH * t);

export const magicKm = (t: number) =>
  (MAGIC_KMH_START / (3600 * MAGIC_GROWTH)) * (Math.exp(MAGIC_GROWTH * t) - 1);

export type DotTone = 'white' | 'green' | 'red' | 'gold' | 'blue' | 'gray' | 'hole';

export interface DotPart {
  d: string;
  tone: DotTone;
  rule?: 'nonzero' | 'evenodd';
  /** 有值時以此線寬描邊判定，而非填色 */
  stroke?: number;
}

export interface MilestoneText {
  name: string;
  lead: string;
  label: string;
}

export interface Milestone extends MilestoneText {
  id: string;
  value: number;
  en: MilestoneText;
  art: DotPart[];
}

export function milestoneText(m: Milestone): MilestoneText {
  return locale.value === 'en' ? m.en : m;
}

export const DISTANCE_MILESTONES: Milestone[] = [
  {
    id: 'sun',
    en: { lead: 'flew all the way to', name: 'the Sun', label: '150 million km' },
    value: 150000000,
    name: '太陽',
    lead: '已經飛到',
    label: '1.5 億公里',
    art: SUN_ART,
  },
  {
    id: 'moon',
    en: { lead: 'flew all the way to', name: 'the Moon', label: '384,400 km' },
    value: 384400,
    name: '月球',
    lead: '已經飛到',
    label: '384,400 公里',
    art: MOON_LANDING_ART,
  },
  {
    id: 'earth',
    en: { lead: 'flew', name: 'around the Earth', label: '40,000 km' },
    value: 40000,
    name: '地球一圈',
    lead: '已經繞完',
    label: '40,000 公里',
    art: EARTH_ART,
  },
  {
    id: 'usa',
    en: { lead: 'flew', name: 'from Taiwan to the USA', label: '11,000 km' },
    value: 11000,
    name: '台灣到美國',
    lead: '已經飛完',
    label: '11,000 公里',
    art: USA_ART,
  },
  {
    id: 'taiwan',
    en: { lead: 'flew', name: 'around Taiwan', label: '1,000 km' },
    value: 1000,
    name: '台灣本島環島',
    lead: '已經飛完',
    label: '1,000 公里',
    art: TAIWAN_ART,
  },
  {
    id: 'penghu',
    en: { lead: 'flew', name: 'around Penghu', label: '100 km' },
    value: 100,
    name: '澎湖環島',
    lead: '已經飛完',
    label: '100 公里',
    art: PENGHU_ART,
  },
  {
    id: 'liuqiu',
    en: { lead: 'flew', name: 'around Xiaoliuqiu', label: '12 km' },
    value: 12,
    name: '小琉球環島',
    lead: '已經飛完',
    label: '12 公里',
    art: LIUQIU_ART,
  },
];

export const SPEED_MILESTONES: Milestone[] = [
  {
    id: 'parker',
    en: { lead: 'Faster than', name: 'the Parker Solar Probe', label: '690,000 km/h' },
    value: 690000,
    name: '派克太陽探測器',
    lead: '比',
    label: '690,000 km/h',
    art: PARKER_ART,
  },
  {
    id: 'apollo',
    en: { lead: 'Faster than', name: 'Apollo 10', label: '39,900 km/h' },
    value: 39900,
    name: '阿波羅 10 號',
    lead: '比',
    label: '39,900 km/h',
    art: [
      { d: 'M44 30H56V82H44Z', tone: 'white' },
      { d: 'M44 30L50 10L56 30Z', tone: 'white' },
      { d: 'M49 2H51V12H49Z', tone: 'white' },
      { d: 'M44 72L34 88H44Z', tone: 'white' },
      { d: 'M56 72L66 88H56Z', tone: 'white' },
      { d: 'M44 46H56V50H44Z', tone: 'red' },
      { d: 'M44 62H56V66H44Z', tone: 'red' },
      { d: 'M44 82H56L50 100Z', tone: 'gold' },
      { d: 'M46.5 82H53.5L50 93Z', tone: 'red' },
    ],
  },
  {
    id: 'fighter',
    en: { lead: 'Faster than', name: 'a fighter jet', label: '2,650 km/h' },
    value: 2650,
    name: '戰鬥機',
    lead: '比',
    label: '2,650 km/h',
    art: [
      {
        d: 'M98 50L62 44L32 14L24 14L32 44L10 46L6 34L1 34L3 50L1 66L6 66L10 54L32 56L24 86L32 86L62 56Z',
        tone: 'white',
      },
      { d: 'M70 47C78 47 83 48.5 85 50C83 51.5 78 53 70 53Z', tone: 'gold' },
    ],
  },
  {
    id: 'plane',
    en: { lead: 'Faster than', name: 'an airliner', label: '900 km/h' },
    value: 900,
    name: '飛機',
    lead: '比',
    label: '900 km/h',
    art: [
      { d: 'M8 46H80C90 46 97 48.5 99 50C97 51.5 90 54 80 54H8Z', tone: 'white' },
      { d: 'M46 46H60L40 10H31Z', tone: 'white' },
      { d: 'M46 54H60L40 90H31Z', tone: 'white' },
      { d: 'M10 46H20L11 28H5Z', tone: 'white' },
      { d: 'M10 54H20L11 72H5Z', tone: 'white' },
      { d: 'M40 26H52V31H40Z', tone: 'red' },
      { d: 'M40 69H52V74H40Z', tone: 'red' },
    ],
  },
  {
    id: 'hsr',
    en: { lead: 'Faster than', name: 'a bullet train', label: '350 km/h' },
    value: 350,
    name: '高鐵',
    lead: '比',
    label: '350 km/h',
    art: [
      { d: 'M4 40H66C82 40 94 50 97 62V68H4Z', tone: 'white' },
      { d: 'M10 47H20V54H10ZM25 47H35V54H25ZM40 47H50V54H40ZM55 47H65V54H55Z', tone: 'hole' },
      { d: 'M72 46C80 46 87 51 90 56H72Z', tone: 'hole' },
      { d: 'M4 60H97V64H4Z', tone: 'red' },
      { d: 'M0 74H100V77H0Z', tone: 'white' },
    ],
  },
  {
    id: 'cheetah',
    en: { lead: 'Faster than', name: 'a cheetah', label: '120 km/h' },
    value: 120,
    name: '獵豹',
    lead: '比',
    label: '120 km/h',
    art: CHEETAH_ART,
  },
];

export function reachedMilestone(list: Milestone[], value: number) {
  return list.find((m) => value >= m.value) ?? null;
}

function trim(n: number) {
  return n.toFixed(1).replace(/\.0$/, '');
}

export function formatBig(v: number) {
  if (v < 100) return trim(v);
  if (locale.value === 'en') {
    if (v >= 1e9) return `${trim(v / 1e9)}B`;
    if (v >= 1e6) return `${trim(v / 1e6)}M`;
    if (v >= 1e4) return `${trim(v / 1e3)}K`;
    return Math.round(v).toLocaleString('en-US');
  }
  if (v >= 1e8) return `${trim(v / 1e8)}億`;
  if (v >= 1e4) return `${trim(v / 1e4)}萬`;
  return Math.round(v).toLocaleString('en-US');
}
