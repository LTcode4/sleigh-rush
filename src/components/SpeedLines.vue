<template>
  <canvas ref="canvasRef" class="speed-lines pointer-events-none absolute inset-0" />
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { MAGIC_KMH_START, MAGIC_KMH_TOP } from 'src/game/milestones';

/**
 * 純視覺的速度線：依顯示時速（魔法時速）決定密度、長度與流速，
 * 不讀寫遊戲狀態，所以不影響實際移動速度、判定與算分。
 */
const props = defineProps<{ speed: number; active: boolean }>();

const VANISH_X = 0.5;
const VANISH_Y = 0.36;
const INNER = 0.42;
const MAX_LINES = 56;
const BURST_DECAY = 1.6;

interface Streak {
  angle: number;
  r: number;
  len: number;
  width: number;
  speed: number;
}

const canvasRef = ref<HTMLCanvasElement>();
let raf = 0;
let observer: ResizeObserver | null = null;
let level = 0;
let burst = 0;
let lastDoubling = 0;

const intensity = (kmh: number) =>
  kmh > 0
    ? Math.min(
        1,
        Math.max(0, Math.log(kmh / MAGIC_KMH_START) / Math.log(MAGIC_KMH_TOP / MAGIC_KMH_START)),
      )
    : 0;

// 時速每翻倍一次，給一下短暫的衝刺感
watch(
  () => props.speed,
  (kmh) => {
    const doubling = kmh > 0 ? Math.floor(Math.log2(kmh / MAGIC_KMH_START)) : 0;
    if (doubling > lastDoubling) burst = 1;
    lastDoubling = doubling;
  },
);

onMounted(() => {
  const canvas = canvasRef.value;
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  let w = 0;
  let h = 0;
  let reach = 0;
  const resize = () => {
    w = Math.max(1, canvas.clientWidth);
    h = Math.max(1, canvas.clientHeight);
    canvas.width = w;
    canvas.height = h;
    reach = Math.hypot(Math.max(VANISH_X, 1 - VANISH_X) * w, Math.max(VANISH_Y, 1 - VANISH_Y) * h);
  };
  observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  const spawn = (s: Streak, anywhere: boolean) => {
    const inner = INNER * Math.min(w, h);
    s.angle = Math.random() * Math.PI * 2;
    s.r = anywhere ? inner + Math.random() * (reach - inner) : inner * (0.8 + Math.random() * 0.4);
    s.len = 0.4 + Math.random() * 0.6;
    s.width = 1 + Math.random() * 1.6;
    s.speed = 0.7 + Math.random() * 0.6;
  };
  const streaks: Streak[] = Array.from({ length: MAX_LINES }, () => {
    const s = { angle: 0, r: 0, len: 0, width: 0, speed: 0 };
    spawn(s, true);
    return s;
  });

  let last = performance.now();
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const target = props.active ? intensity(props.speed) : 0;
    level += (target - level) * Math.min(1, dt * 2);
    burst = Math.max(0, burst - dt * BURST_DECAY);
    const k = Math.min(1, level + burst * 0.35);
    ctx.clearRect(0, 0, w, h);
    if (k < 0.01) return;

    const cx = VANISH_X * w;
    const cy = VANISH_Y * h;
    const count = Math.round(8 + (MAX_LINES - 8) * k);
    const flow = reach * (0.9 + k * 2.6);
    const inner = INNER * Math.min(w, h);
    ctx.lineCap = 'round';
    for (let i = 0; i < count; i += 1) {
      const s = streaks[i];
      s.r += flow * s.speed * dt;
      if (s.r > reach * 1.1) spawn(s, false);
      const len = reach * s.len * (0.12 + k * 0.38);
      const r0 = Math.max(inner, s.r - len);
      if (s.r > r0) {
        const fade = Math.min(1, (r0 - inner) / (reach * 0.2));
        const dx = Math.cos(s.angle);
        const dy = Math.sin(s.angle);
        ctx.strokeStyle = `rgba(255,255,255,${(0.12 + 0.4 * k) * fade})`;
        ctx.lineWidth = s.width * (0.8 + k);
        ctx.beginPath();
        ctx.moveTo(cx + dx * r0, cy + dy * r0);
        ctx.lineTo(cx + dx * s.r, cy + dy * s.r);
        ctx.stroke();
      }
    }
  };
  raf = requestAnimationFrame(tick);
});

onBeforeUnmount(() => {
  cancelAnimationFrame(raf);
  observer?.disconnect();
});
</script>

<style scoped>
.speed-lines {
  width: 100%;
  height: 100%;
}
</style>
