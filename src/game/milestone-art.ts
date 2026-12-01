import type { DotPart } from './milestones';

type Pt = [number, number];

const f = (n: number) => +n.toFixed(1);

export const circle = (cx: number, cy: number, r: number) =>
  `M${f(cx - r)} ${f(cy)}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;

const poly = (pts: Pt[]) => `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z`;

function smooth(pts: Pt[], closed = true) {
  const n = pts.length;
  const at = (i: number) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i += 1) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(
      p2[0] - (p3[0] - p1[0]) / 6,
    )} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return closed ? `${d}Z` : d;
}

const move = (pts: Pt[], dx: number, dy: number, s = 1): Pt[] =>
  pts.map(([x, y]) => [x * s + dx, y * s + dy]);

const relax = (pts: Pt[]) =>
  pts.map((p, i): Pt => {
    const a = pts[(i - 1 + pts.length) % pts.length];
    const b = pts[(i + 1) % pts.length];
    return [(a[0] + b[0] + p[0] * 2) / 4, (a[1] + b[1] + p[1] * 2) / 4];
  });

/** 沿海岸法線往內縮 inset 並擺動 wiggle，畫出一圈彎曲的環島公路 */
function ringRoad(pts: Pt[], inset: number, wiggle: number, waves: number) {
  const dense: Pt[] = [];
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    for (let k = 0; k < 4; k += 1)
      dense.push([p[0] + ((q[0] - p[0]) * k) / 4, p[1] + ((q[1] - p[1]) * k) / 4]);
  });
  const n = dense.length;
  const area = dense.reduce((a, p, i) => {
    const q = dense[(i + 1) % n];
    return a + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const sign = area > 0 ? 1 : -1;
  let out = dense.map(([x, y], i): Pt => {
    const prev = dense[(i - 2 + n) % n];
    const next = dense[(i + 2) % n];
    const tx = next[0] - prev[0];
    const ty = next[1] - prev[1];
    const len = Math.hypot(tx, ty) || 1;
    const d = inset + wiggle * Math.sin((i / n) * Math.PI * 2 * waves);
    return [x - (ty / len) * d * sign, y + (tx / len) * d * sign];
  });
  for (let r = 0; r < 6; r += 1) {
    out = relax(out);
  }
  return smooth(out.filter((_, i) => i % 2 === 0));
}

const ROAD_W = 3.6;

/* ---------- 台灣（依實際經緯度，番薯形） ---------- */
const TAIWAN_LONLAT: Pt[] = [
  [121.56, 25.3],
  [121.93, 25.02],
  [121.83, 24.62],
  [121.83, 24.33],
  [121.62, 24.0],
  [121.48, 23.4],
  [121.18, 22.8],
  [120.9, 22.35],
  [120.85, 21.9],
  [120.72, 22.0],
  [120.62, 22.3],
  [120.32, 22.55],
  [120.15, 22.98],
  [120.1, 23.4],
  [120.2, 23.8],
  [120.45, 24.25],
  [120.72, 24.62],
  [120.95, 24.88],
  [121.22, 25.1],
  [121.4, 25.22],
];
const TAIWAN: Pt[] = TAIWAN_LONLAT.map(([lon, lat]) => [
  50 + (lon - 121.0) * 29,
  6 + (25.3 - lat) * 25.9,
]);

const island = (
  pts: Pt[],
  inset: number,
  wiggle: number,
  waves: number,
  roadPts = pts,
): DotPart[] => [
  { d: smooth(pts), tone: 'green' },
  { d: ringRoad(roadPts, inset, wiggle, waves), tone: 'gray', stroke: ROAD_W },
];

export const TAIWAN_ART = island(
  TAIWAN,
  8.5,
  0,
  1,
  // 南端太窄，公路在恆春半島前就繞回來，避免縮成小圈
  TAIWAN.filter(([, y]) => y < 78),
);

const PENGHU_MAIN: Pt[] = [
  [28, 32],
  [40, 22],
  [54, 22],
  [64, 30],
  [66, 42],
  [58, 50],
  [64, 58],
  [60, 70],
  [46, 74],
  [34, 68],
  [26, 58],
  [30, 48],
  [22, 42],
];
export const PENGHU_ART: DotPart[] = [
  ...island(PENGHU_MAIN, 8, 1.6, 7),
  { d: circle(80, 24, 5.5), tone: 'green' },
  { d: circle(82, 58, 4.5), tone: 'green' },
  { d: circle(18, 80, 4.5), tone: 'green' },
  { d: circle(74, 84, 3.5), tone: 'green' },
];

const LIUQIU: Pt[] = Array.from({ length: 16 }, (_, i): Pt => {
  const a = (i / 16) * Math.PI * 2;
  const rot = -0.6;
  const x = Math.cos(a) * 36 * (1 + 0.08 * Math.sin(a * 3));
  const y = Math.sin(a) * 24;
  return [50 + x * Math.cos(rot) - y * Math.sin(rot), 50 + x * Math.sin(rot) + y * Math.cos(rot)];
});
export const LIUQIU_ART = island(LIUQIU, 9, 1.8, 6);

/* ---------- 台灣到美國 ---------- */
const USA_LONLAT: Pt[] = [
  [-124.7, 48.4],
  [-95, 49],
  [-89, 48],
  [-84.5, 46.5],
  [-82.5, 45.5],
  [-83, 42],
  [-79, 42.8],
  [-76, 44],
  [-75, 45],
  [-71, 45],
  [-69, 47.4],
  [-67, 45],
  [-70, 43.5],
  [-70, 41.7],
  [-74, 40.5],
  [-75.5, 38.5],
  [-76, 37],
  [-75.5, 35.3],
  [-78, 34],
  [-81, 31.5],
  [-80.5, 28.5],
  [-80, 25.3],
  [-81.5, 25.5],
  [-82.5, 27.5],
  [-83, 29],
  [-84.5, 30],
  [-89, 30.2],
  [-89.5, 29],
  [-91, 29.5],
  [-94, 29.6],
  [-97.3, 27.5],
  [-97.2, 26],
  [-99, 26.5],
  [-101, 29.8],
  [-103, 29],
  [-104.5, 29.8],
  [-106.5, 31.8],
  [-111, 31.3],
  [-114.8, 32.5],
  [-117.1, 32.5],
  [-118.5, 34],
  [-120.6, 34.6],
  [-122.5, 37.5],
  [-123.8, 39.5],
  [-124.2, 42],
  [-124, 46],
];
const USA: Pt[] = USA_LONLAT.map(([lon, lat]) => [52 + (lon + 125) * 0.79, 36 + (49 - lat)]);

const TW_SMALL = move(TAIWAN, -4, 42, 0.4);

const place = (pts: Pt[], cx: number, cy: number, s: number, r: number) =>
  poly(
    pts.map(([x, y]) => [
      cx + (x * Math.cos(r) - y * Math.sin(r)) * s,
      cy + (x * Math.sin(r) + y * Math.cos(r)) * s,
    ]),
  );

const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [x, -y]);
const placeBoth = (pts: Pt[], cx: number, cy: number, sc: number, r: number) =>
  place(pts, cx, cy, sc, r) + place(mirror(pts), cx, cy, sc, r);

const PLANE_FUSELAGE: Pt[] = [
  [13.5, 0],
  [12.5, -1.3],
  [10.5, -2],
  [-10, -2],
  [-12.5, -1.1],
  [-13.5, 0],
  [-12.5, 1.1],
  [-10, 2],
  [10.5, 2],
  [12.5, 1.3],
];
const PLANE_WING: Pt[] = [
  [4.5, -1.8],
  [-4.5, -13.5],
  [-7.5, -13.5],
  [-3.5, -1.8],
];
const PLANE_TAIL: Pt[] = [
  [-8, -1.8],
  [-11.5, -6.5],
  [-13.5, -6.5],
  [-12, -1.8],
];
const PLANE_ENGINE: Pt[] = [
  [2.5, -7.8],
  [-2.5, -7.8],
  [-2.5, -5.2],
  [2.5, -5.2],
];

const PLANE_R = -0.32;
const PLANE_X = 37;
const PLANE_Y = 28;
const PLANE_S = 1.25;
const speedLine = (x: number, y: number, len: number) =>
  `M${f(x)} ${f(y)}L${f(x - Math.cos(PLANE_R) * len)} ${f(y - Math.sin(PLANE_R) * len)}`;
export const USA_ART: DotPart[] = [
  { d: smooth(TW_SMALL), tone: 'green' },
  { d: poly(USA), tone: 'green' },
  {
    d: `${speedLine(19, 42, 6)}${speedLine(17, 35, 8)}${speedLine(20, 28, 5)}`,
    tone: 'gray',
    stroke: 1.6,
  },
  { d: placeBoth(PLANE_WING, PLANE_X, PLANE_Y, PLANE_S, PLANE_R), tone: 'white' },
  { d: placeBoth(PLANE_TAIL, PLANE_X, PLANE_Y, PLANE_S, PLANE_R), tone: 'white' },
  { d: placeBoth(PLANE_ENGINE, PLANE_X, PLANE_Y, PLANE_S, PLANE_R), tone: 'gray' },
  { d: place(PLANE_FUSELAGE, PLANE_X, PLANE_Y, PLANE_S, PLANE_R), tone: 'white' },
];

/* ---------- 地球（藍海綠地，正射投影看美洲） ---------- */
const NORTH_AMERICA: Pt[] = [
  [-165, 65],
  [-158, 71],
  [-140, 70],
  [-120, 70],
  [-100, 68],
  [-85, 69],
  [-80, 63],
  [-92, 58],
  [-82, 52],
  [-78, 58],
  [-66, 60],
  [-60, 55],
  [-56, 52],
  [-64, 47],
  [-66, 44],
  [-70, 42],
  [-74, 40.5],
  [-76, 37],
  [-76, 35],
  [-81, 31.5],
  [-80.5, 26],
  [-81.5, 25.5],
  [-82.7, 28],
  [-84, 30],
  [-89, 30],
  [-94, 29.6],
  [-97.4, 27],
  [-97.5, 22],
  [-95, 19],
  [-91, 19],
  [-90.3, 21],
  [-87, 21.5],
  [-88, 16],
  [-84, 15.5],
  [-83.5, 11],
  [-81, 8.5],
  [-77.5, 8.5],
  [-79.5, 7.5],
  [-83, 8],
  [-86, 11],
  [-88, 13.5],
  [-92, 14.5],
  [-96, 15.8],
  [-105, 20],
  [-110, 24],
  [-114, 30],
  [-117, 32.5],
  [-120.6, 34.5],
  [-124, 40],
  [-124, 46],
  [-125, 49],
  [-130, 54],
  [-137, 58.5],
  [-146, 60.5],
  [-152, 59],
  [-158, 57],
  [-163, 55],
  [-158, 58.5],
  [-165, 62],
];
const GREENLAND: Pt[] = [
  [-73, 78],
  [-60, 82],
  [-30, 83],
  [-20, 80],
  [-20, 72],
  [-25, 68],
  [-35, 65],
  [-42, 60],
  [-48, 61],
  [-53, 66],
  [-55, 70],
  [-60, 76],
];
const SOUTH_AMERICA: Pt[] = [
  [-77, 8],
  [-72, 12],
  [-62, 10.5],
  [-60, 8.5],
  [-52, 5],
  [-50, 0],
  [-44, -2.5],
  [-35, -5.5],
  [-35, -9],
  [-39, -15],
  [-40, -22],
  [-45, -23.5],
  [-48.5, -28],
  [-53, -34],
  [-58, -34.5],
  [-57, -38],
  [-62, -39],
  [-65, -42],
  [-65, -47],
  [-69, -51],
  [-68.5, -55],
  [-72, -54],
  [-75, -50],
  [-74, -45],
  [-73.5, -38],
  [-71.5, -30],
  [-70.3, -18],
  [-75, -15],
  [-77, -12],
  [-80, -6],
  [-81, -4],
  [-80, 0],
  [-79, 2],
  [-77.5, 4],
];
const AFRICA: Pt[] = [
  [-17, 15],
  [-17, 21],
  [-13, 27.5],
  [-9.5, 30],
  [-6, 35.8],
  [10, 37],
  [30, 31],
  [43, 12],
  [51, 12],
  [40, -15],
  [35, -25],
  [20, -35],
  [12, -17],
  [9, 4],
  [-8, 4.5],
  [-13, 8],
];

const GLOBE_R = 33;
function ortho(pts: Pt[], lon0 = -68, lat0 = 18): Pt[] {
  const rad = Math.PI / 180;
  const s0 = Math.sin(lat0 * rad);
  const c0 = Math.cos(lat0 * rad);
  return pts.map(([lon, lat]) => {
    const p = lat * rad;
    const l = (lon - lon0) * rad;
    let x = Math.cos(p) * Math.sin(l);
    let y = c0 * Math.sin(p) - s0 * Math.cos(p) * Math.cos(l);
    const front = s0 * Math.sin(p) + c0 * Math.cos(p) * Math.cos(l);
    if (front < 0) {
      const n = Math.hypot(x, y) || 1;
      x /= n;
      y /= n;
    }
    return [50 + x * GLOBE_R, 50 - y * GLOBE_R];
  });
}

const GLOBE = circle(50, 50, GLOBE_R);

const ORBIT_ROT = -0.38;
const orbitAt = (t: number): Pt => {
  const x = Math.cos(t) * 44;
  const y = Math.sin(t) * 12;
  return [
    50 + x * Math.cos(ORBIT_ROT) - y * Math.sin(ORBIT_ROT),
    50 + x * Math.sin(ORBIT_ROT) + y * Math.cos(ORBIT_ROT),
  ];
};
const orbitArc = (from: number, to: number) =>
  `M${Array.from({ length: 41 }, (_, i) => orbitAt(from + ((to - from) * i) / 40))
    .map(([x, y]) => `${f(x)} ${f(y)}`)
    .join('L')}`;

/** 經典火箭：尖頭、圓窗、尾翼、火焰；local 座標朝 +x */
const ROCKET_NOSE: Pt[] = [
  [5, -4.5],
  [9, -3.8],
  [12, -2.4],
  [14.5, 0],
  [12, 2.4],
  [9, 3.8],
  [5, 4.5],
];
const ROCKET_BODY: Pt[] = [
  [5, -4.5],
  [-9, -4.5],
  [-9, 4.5],
  [5, 4.5],
];
const ROCKET_FIN: Pt[] = [
  [-2, -4.5],
  [-10, -10],
  [-11, -10],
  [-9, -4.5],
];
const ROCKET_NOZZLE: Pt[] = [
  [-9, -3],
  [-11.5, -3.6],
  [-11.5, 3.6],
  [-9, 3],
];
const ROCKET_FLAME: Pt[] = [
  [-11.5, -3.2],
  [-17, -1.6],
  [-21, 0],
  [-17, 1.6],
  [-11.5, 3.2],
];
const ROCKET_FLAME_CORE: Pt[] = [
  [-11.5, -1.6],
  [-16, 0],
  [-11.5, 1.6],
];
function rocket(cx: number, cy: number, sc: number, r: number, flame = true): DotPart[] {
  const wx = cx + Math.cos(r) * 0.5 * sc;
  const wy = cy + Math.sin(r) * 0.5 * sc;
  return [
    ...(flame
      ? [
          { d: place(ROCKET_FLAME, cx, cy, sc, r), tone: 'gold' as const },
          { d: place(ROCKET_FLAME_CORE, cx, cy, sc, r), tone: 'red' as const },
        ]
      : []),
    { d: placeBoth(ROCKET_FIN, cx, cy, sc, r), tone: 'red' },
    { d: place(ROCKET_NOZZLE, cx, cy, sc, r), tone: 'gray' },
    { d: place(ROCKET_BODY, cx, cy, sc, r), tone: 'white' },
    { d: place(ROCKET_NOSE, cx, cy, sc, r), tone: 'red' },
    { d: circle(wx, wy, 2.6 * sc), tone: 'blue' },
  ];
}

const ROCKET_T = -0.12;
const [rocketX, rocketY] = orbitAt(ROCKET_T);

export const EARTH_ART: DotPart[] = [
  { d: orbitArc(Math.PI, Math.PI * 2 + ROCKET_T), tone: 'gray', stroke: 1.5 },
  { d: GLOBE, tone: 'blue' },
  { d: poly(ortho(NORTH_AMERICA)), tone: 'green' },
  { d: poly(ortho(GREENLAND)), tone: 'green' },
  { d: poly(ortho(SOUTH_AMERICA)), tone: 'green' },
  { d: poly(ortho(AFRICA)), tone: 'green' },
  { d: orbitArc(0, Math.PI), tone: 'white', stroke: 1.6 },
  { d: orbitArc(ROCKET_T, 0), tone: 'white', stroke: 1.6 },
  ...rocket(rocketX - 2, rocketY - 8, 1, -Math.PI / 2 - 0.3),
];

/* ---------- 月球登陸：整顆月球、著陸火箭、太空人 ---------- */
export const MOON_LANDING_ART: DotPart[] = [
  // 著陸火箭（直立，腳架落在月面）
  { d: 'M28.5 38L25.5 50.5M37.5 38L39.5 45', tone: 'gray', stroke: 1.8 },
  ...rocket(33, 27.5, 1.25, -Math.PI / 2, false),
  // 太空人
  { d: 'M51 24H65V35H51Z', tone: 'gray' },
  { d: 'M53.5 35H57.5V41H53.5ZM58.5 35H62.5V41H58.5Z', tone: 'white' },
  { d: 'M52.5 40.5H58V43H52.5ZM58 40.5H63.5V43H58Z', tone: 'gray' },
  { d: 'M53 27L50.5 34.5', tone: 'white', stroke: 3.4 },
  { d: 'M63 27L65.5 34.5', tone: 'white', stroke: 3.4 },
  { d: 'M52.5 23.5H63.5V36H52.5Z', tone: 'white' },
  { d: 'M55.5 28H60.5V31.5H55.5Z', tone: 'red' },
  { d: circle(58, 17.5, 6.5), tone: 'white' },
  { d: 'M53.5 15.5Q58 12.5 62.5 15.5V19.5Q58 22.5 53.5 19.5Z', tone: 'gold' },
];

/* ---------- 太陽 ---------- */
const sunRays = (() => {
  const parts: string[] = [];
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const p = (r: number, da: number) =>
      `${f(50 + Math.cos(a + da) * r)} ${f(50 + Math.sin(a + da) * r)}`;
    parts.push(`M${p(36, -0.13)}L${p(49, 0)}L${p(36, 0.13)}Z`);
  }
  return parts.join('');
})();
export const SUN_ART: DotPart[] = [
  { d: sunRays, tone: 'gold' },
  { d: circle(50, 50, 31), tone: 'gold' },
];

/* ---------- 派克太陽探測器（衛星造型） ---------- */
const panel = (x: number) => {
  const grid: string[] = [];
  for (let i = 1; i < 4; i += 1)
    grid.push(`M${x + i * 8 - 0.6} 35H${x + i * 8 + 0.6}V55H${x + i * 8 - 0.6}Z`);
  return grid.join('');
};
export const PARKER_ART: DotPart[] = [
  { d: 'M4 35H36V55H4Z', tone: 'blue' },
  { d: 'M64 35H96V55H64Z', tone: 'blue' },
  { d: `${panel(4)}${panel(64)}`, tone: 'hole' },
  { d: 'M36 43.5H64V46.5H36Z', tone: 'white' },
  { d: 'M41 32H59V60H41Z', tone: 'white' },
  { d: 'M44 40H56V44H44Z', tone: 'red' },
  { d: 'M50 60V68', tone: 'white', stroke: 2 },
  { d: 'M41 74Q50 64 59 74Z', tone: 'white' },
  { d: 'M33 26Q50 16 67 26L67 29Q50 21 33 29Z', tone: 'gold' },
];

/* ---------- 獵豹 ---------- */
const CHEETAH_BODY: Pt[] = [
  [22, 46],
  [30, 38],
  [44, 36],
  [58, 38],
  [68, 36],
  [74, 32],
  [80, 28],
  [86, 27],
  [92, 30],
  [96, 34],
  [95, 38],
  [90, 40],
  [84, 41],
  [78, 46],
  [72, 54],
  [60, 56],
  [46, 53],
  [34, 56],
  [26, 55],
  [20, 51],
];
const limb = (pts: Pt[], w = 5.5): DotPart => ({ d: smooth(pts, false), tone: 'gold', stroke: w });
export const CHEETAH_ART: DotPart[] = [
  limb(
    [
      [23, 45],
      [14, 42],
      [7, 36],
      [4, 28],
      [7, 22],
    ],
    4,
  ),
  limb([
    [68, 53],
    [68, 63],
    [62, 70],
    [57, 72],
  ]),
  limb([
    [38, 53],
    [43, 62],
    [50, 68],
    [55, 67],
  ]),
  limb([
    [74, 50],
    [82, 58],
    [90, 62],
    [98, 62],
  ]),
  limb([
    [28, 50],
    [18, 58],
    [10, 62],
    [2, 62],
  ]),
  { d: smooth(CHEETAH_BODY), tone: 'gold' },
  { d: 'M79 30L82 22.5L87 28Z', tone: 'gold' },
  {
    d: [
      [36, 43],
      [46, 41],
      [56, 44],
      [42, 48.5],
      [52, 49],
      [62, 45],
      [66, 40.5],
      [11, 39],
    ]
      .map(([x, y]) => circle(x, y, 1.2))
      .join(''),
    tone: 'hole',
  },
  { d: circle(89, 32, 1.2), tone: 'hole' },
  { d: 'M89.5 33.5L91 39', tone: 'hole', stroke: 1.3 },
];
