import { locale } from 'src/i18n';
import type { Locale } from 'src/i18n';

export type GiftForm = 'square' | 'rect' | 'circle' | 'triangle' | 'heart';
export type GiftColor = 'red' | 'green';
export type GiftShape = `${GiftForm}-${GiftColor}`;

export const GIFT_FORMS: GiftForm[] = ['square', 'rect', 'circle', 'triangle', 'heart'];
export const GIFT_COLORS: GiftColor[] = ['red', 'green'];

const FORM_NAME: Record<Locale, Record<GiftForm, string>> = {
  zh: { square: '方塊', rect: '長方形', circle: '圓球', triangle: '三角', heart: '愛心' },
  en: { square: 'square', rect: 'rectangle', circle: 'ball', triangle: 'triangle', heart: 'heart' },
};
const COLOR_NAME: Record<Locale, Record<GiftColor, string>> = {
  zh: { red: '紅色', green: '綠色' },
  en: { red: 'red', green: 'green' },
};

export interface GiftInfo {
  id: GiftShape;
  form: GiftForm;
  color: GiftColor;
}

export const formOf = (kind: GiftShape) => kind.split('-')[0] as GiftForm;
export const colorOf = (kind: GiftShape) => kind.split('-')[1] as GiftColor;

export const GIFT_SHAPES: GiftShape[] = GIFT_FORMS.flatMap((f) =>
  GIFT_COLORS.map((c) => `${f}-${c}` as GiftShape),
);

export const GIFTS = Object.fromEntries(
  GIFT_SHAPES.map((id) => {
    const form = formOf(id);
    const color = colorOf(id);
    return [id, { id, form, color }];
  }),
) as Record<GiftShape, GiftInfo>;

export function giftName(shape: GiftShape) {
  const l = locale.value;
  const color = COLOR_NAME[l][colorOf(shape)];
  const form = FORM_NAME[l][formOf(shape)];
  return l === 'en' ? `${color} ${form}` : `${color}${form}`;
}

function shuffle<T>(list: T[]) {
  const pool = [...list];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

export function pickGifts(count = 3): GiftShape[] {
  const form = shuffle(GIFT_FORMS)[0];
  const pair = GIFT_COLORS.map((c) => `${form}-${c}` as GiftShape);
  const rest = shuffle(GIFT_SHAPES.filter((k) => !pair.includes(k)));
  return shuffle([...pair, ...rest].slice(0, count));
}
