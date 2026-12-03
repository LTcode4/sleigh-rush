<template>
  <q-page
    v-if="result"
    ref="pageRef"
    class="relative h-full overflow-hidden bg-black text-white"
    @pointerdown="onPagePointer">
    <div class="sky pointer-events-none absolute inset-0" />
    <div class="dither-dots bg-dots pointer-events-none absolute inset-0" />
    <div class="moon pointer-events-none absolute">
      <DottedMoon color="var(--c-moon)" />
    </div>
    <SnowFall :count="24" />

    <SnowTown :houses="false" layer="back" />

    <GiftRain ref="rainRef" :order="result.order ?? []" @done="showInfo = true" />

    <button
      v-if="!showInfo"
      class="skip absolute inset-0"
      :aria-label="t('result.skip')"
      @click="skipRain" />

    <SnowTown :houses="false" layer="front" />

    <div v-if="showInfo" class="scrim pointer-events-none absolute inset-0" />
    <button
      v-if="showInfo"
      data-no-shot
      class="home-btn absolute z-10 flex items-center justify-center"
      :aria-label="t('result.home')"
      @click="goHome">
      <svg viewBox="0 0 24 24" class="h-7 w-7" aria-hidden="true">
        <path
          :d="HOME_ICON"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round" />
      </svg>
    </button>
    <div v-if="showInfo" class="relative flex h-full flex-col items-center px-5 pb-[6%] pt-[8%]">
      <div class="flex w-full flex-1 flex-col items-center justify-center">
        <div class="anim-rise flex flex-col items-center">
          <button class="sleigh-btn" :aria-label="t('result.sleighRun')" @click="runSleigh">
            <SleighPreview
              ref="sleighRef"
              :color="appStore.sleighColor"
              :active="sleighRunning"
              capture
              :bleed="1.8"
              class="sleigh" />
          </button>
          <p class="headline mt-2 text-title font-black tracking-[0.3em]">
            {{ t('result.headline') }}
          </p>
        </div>

        <div
          class="tag anim-rise relative mt-6 w-[80%] max-w-[18rem]"
          style="animation-delay: 0.15s">
          <div class="tag-inner flex flex-col items-center px-4 py-4">
            <p class="text-body tracking-[0.4em] text-white/60">{{ t('result.score') }}</p>
            <p class="score mt-1 font-mono font-bold leading-none">
              {{ shownScore.toLocaleString() }}
            </p>
          </div>
        </div>

        <div class="mt-4 grid w-full max-w-[18rem] grid-cols-2 gap-3">
          <div
            class="stat anim-rise relative flex flex-col items-center py-3"
            style="animation-delay: 0.35s">
            <div class="stat-gifts pointer-events-none absolute" aria-hidden="true">
              <XmasIcon
                :name="`gift-${decoGifts[1]}`"
                fat
                :backing="giftBacking(decoGifts[1])"
                class="stat-gift stat-gift-back" />
              <XmasIcon
                :name="`gift-${decoGifts[0]}`"
                fat
                :backing="giftBacking(decoGifts[0])"
                class="stat-gift stat-gift-front" />
            </div>
            <span class="font-mono text-title font-bold leading-none">
              {{ result.delivered }}
            </span>
            <span class="mt-1.5 text-body text-white/60">{{ t('result.delivered') }}</span>
          </div>
          <div
            class="stat anim-rise relative flex flex-col items-center py-3"
            style="animation-delay: 0.45s">
            <div class="stat-speed pointer-events-none absolute flex flex-col items-center">
              <SpeedMeter :distance="0" :speed="result.topSpeed" show="speed" />
              <span class="stat-speed-label">{{ t('result.speed') }}</span>
            </div>
            <span class="font-mono text-title font-bold leading-none">
              {{ formatBig(result.distanceKm ?? 0) }}<span class="ml-0.5 text-body">km</span>
            </span>
            <span class="mt-1.5 text-body text-white/60">{{ t('result.distance') }}</span>
          </div>
        </div>
      </div>

      <div ref="actionsRef" data-no-shot class="flex w-full max-w-[20rem] flex-col gap-3 pt-3">
        <button
          v-if="shareable"
          class="chubby-btn bg-white py-2.5 text-body font-black text-black"
          :disabled="sharing"
          @click="share">
          {{ t('result.share') }}
        </button>
        <button class="chubby-btn bg-red py-2.5 text-body font-black text-white" @click="retry">
          {{ t('result.retry') }}
        </button>
        <a
          class="chubby-btn block bg-green py-2.5 text-center text-body font-black text-white"
          :href="moreGamesUrl">
          {{ t('result.moreGames') }}
        </a>
      </div>
    </div>

    <div data-no-shot class="contents">
      <DropDialog v-model="showMilestone" closable>
        <div class="flex flex-col items-center px-5 pb-6 pt-8 text-center">
          <MilestoneEgg :distance-km="result.distanceKm ?? 0" :top-speed="result.topSpeed" />
          <button
            class="chubby-btn mt-5 w-full bg-red py-2.5 text-body font-black text-white"
            @click="showMilestone = false">
            {{ t('result.awesome') }}
          </button>
        </div>
      </DropDialog>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import DottedMoon from 'components/DottedMoon.vue';
import DropDialog from 'components/DropDialog.vue';
import GiftRain from 'components/GiftRain.vue';
import MilestoneEgg from 'components/MilestoneEgg.vue';
import SleighPreview from 'components/SleighPreview.vue';
import SnowFall from 'components/SnowFall.vue';
import SnowTown from 'components/SnowTown.vue';
import SpeedMeter from 'components/SpeedMeter.vue';
import XmasIcon from 'components/XmasIcon.vue';
import type { GiftShape } from 'src/game/gifts';
import { useAppStore } from 'src/stores/app-store';
import { scoreOf } from 'src/game/score';
import { sound } from 'src/game/sound';
import { homePath, locale, t } from 'src/i18n';
import { canShareImage, captureTop, shareImage } from 'src/utils/share';
import {
  DISTANCE_MILESTONES,
  SPEED_MILESTONES,
  formatBig,
  milestoneText,
  reachedMilestone,
} from 'src/game/milestones';

const router = useRouter();
const appStore = useAppStore();
const result = computed(() => appStore.lastResult);

if (!appStore.lastResult) router.replace({ name: 'HomePage' });

const decoGifts = computed<[GiftShape, GiftShape]>(() => {
  const order = result.value?.order ?? [];
  const first = order[0] ?? 'square-red';
  const second = order.find((g) => g.split('-')[1] !== first.split('-')[1]) ?? 'heart-green';
  return [first, second];
});

const SLEIGH_RUN_MS = 3000;
const sleighRunning = ref(false);
let sleighTimer = 0;
// 彩蛋：點雪橇會像選擇頁被選中時一樣原地跑一陣子
function runSleigh() {
  sound.unlock();
  if (!sleighRunning.value) sound.count(false);
  sleighRunning.value = true;
  window.clearTimeout(sleighTimer);
  sleighTimer = window.setTimeout(() => {
    sleighRunning.value = false;
  }, SLEIGH_RUN_MS);
}

const GIFT_BACKING: Record<string, string> = { red: '#9e2522', green: '#22713a' };
function giftBacking(shape: GiftShape) {
  return GIFT_BACKING[shape.split('-')[1]] ?? GIFT_BACKING.red;
}

const score = computed(() => (result.value ? scoreOf(result.value) : 0));

const showInfo = ref(false);

const rainRef = ref<InstanceType<typeof GiftRain>>();
function skipRain() {
  rainRef.value?.skip();
  showInfo.value = true;
}
function onPagePointer(e: PointerEvent) {
  if (!showInfo.value || (e.target as HTMLElement).closest('button')) return;
  rainRef.value?.poke(e.clientX, e.clientY);
}

const hasMilestone = computed(() => {
  const r = result.value;
  if (!r) return false;
  return (
    !!reachedMilestone(DISTANCE_MILESTONES, r.distanceKm ?? 0) ||
    !!reachedMilestone(SPEED_MILESTONES, r.topSpeed)
  );
});
const showMilestone = ref(false);

const HOME_ICON =
  'M3.2 11.2 12 3.8l8.8 7.4M5.8 9.4V19a1.2 1.2 0 0 0 1.2 1.2h3.4v-5.4h3.2v5.4H17a1.2 1.2 0 0 0 1.2-1.2V9.4';

const pageRef = ref<{ $el: HTMLElement }>();
const actionsRef = ref<HTMLElement>();
const shareable = ref(canShareImage());
const sharing = ref(false);
let shotPromise: Promise<File> | null = null;

const SHOT_BOTTOM_PAD = 56;

const sleighRef = ref<InstanceType<typeof SleighPreview>>();

async function takeShot(): Promise<File> {
  const page = pageRef.value?.$el;
  const actions = actionsRef.value;
  if (!page || !actions) throw new Error('not ready');
  // 截到按鈕區上緣再往下留一段緩衝；按鈕在截圖裡是隱形的，這段會延伸出背景，
  // 也確保凸出方框的禮物、時速儀表完整入鏡
  const { top } = page.getBoundingClientRect();
  const contentBottom = Math.max(
    actions.getBoundingClientRect().top,
    ...Array.from(page.querySelectorAll('.stat-gifts, .stat-speed')).map(
      (el) => el.getBoundingClientRect().bottom,
    ),
  );
  const cutY = contentBottom - top + SHOT_BOTTOM_PAD;
  // 分享圖固定用正面角度，避免截到雪橇背對
  sleighRef.value?.holdFront(true);
  try {
    return await captureTop(page, cutY, 'sleigh-rush.png');
  } finally {
    sleighRef.value?.holdFront(false);
  }
}

function prepareShot() {
  if (!shareable.value || shotPromise) return;
  const p = takeShot();
  shotPromise = p;
  p.catch(() => {
    if (shotPromise === p) shotPromise = null;
  });
}

// 分享文：分數 + 達成的距離／速度成就（沒達成就寫實際數字）+ 邀請
function shareText() {
  const r = result.value;
  if (!r) return '';
  const km = formatBig(r.distanceKm ?? 0);
  const speed = formatBig(r.topSpeed);
  const dist = reachedMilestone(DISTANCE_MILESTONES, r.distanceKm ?? 0);
  const fast = reachedMilestone(SPEED_MILESTONES, r.topSpeed);
  return [
    t('result.shareScore', { score: score.value.toLocaleString() }),
    dist
      ? t('result.shareDistanceGoal', { ...milestoneText(dist), km })
      : t('result.shareDistance', { km }),
    fast
      ? t('result.shareSpeedGoal', { name: milestoneText(fast).name, speed })
      : t('result.shareSpeed', { speed }),
    t('result.shareInvite'),
  ].join('\n');
}

async function share() {
  if (sharing.value) return;
  sharing.value = true;
  try {
    prepareShot();
    if (!shotPromise) return;
    const file = await shotPromise;
    await shareImage(file, shareText(), `${window.location.origin}${homePath()}`);
  } catch {
    // 截圖失敗就略過，不打斷使用者
  } finally {
    sharing.value = false;
  }
}

const shownScore = ref(0);
let raf = 0;
let milestoneTimer = 0;
let shotTimer = 0;
watch(showInfo, (v) => {
  if (!v) return;
  const target = score.value;
  const start = performance.now();
  const duration = Math.min(1600, 400 + target * 0.5);
  const tick = (now: number) => {
    const k = Math.min(1, (now - start) / duration);
    shownScore.value = Math.round(target * (1 - (1 - k) ** 3));
    if (k < 1) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  shotTimer = window.setTimeout(prepareShot, Math.max(duration, 1000) + 100);
  if (hasMilestone.value) {
    milestoneTimer = window.setTimeout(() => {
      showMilestone.value = true;
    }, duration + 400);
  }
});
onBeforeUnmount(() => {
  cancelAnimationFrame(raf);
  window.clearTimeout(milestoneTimer);
  window.clearTimeout(shotTimer);
  window.clearTimeout(sleighTimer);
});

const moreGamesUrl = computed(() =>
  locale.value === 'en'
    ? 'https://pocket-fest.web-interactive.org/en'
    : 'https://pocket-fest.web-interactive.org/',
);

function retry() {
  router.replace({ name: 'GamePage', query: router.currentRoute.value.query });
}

function goHome() {
  router.replace({ name: 'HomePage', query: router.currentRoute.value.query });
}
</script>

<style scoped>
.sky {
  background: var(--c-black);
}
.skip {
  z-index: 1;
}
.scrim {
  background: var(--c-black-60);
  animation: anim-fade-in 0.5s both;
}
@keyframes anim-fade-in {
  from {
    opacity: 0;
  }
}
.moon {
  --c-moon: #f4f4f4;
  top: 4%;
  right: 6%;
  width: 26%;
  aspect-ratio: 1;
  border-radius: 50%;
  box-shadow: 0 0 40px var(--c-white-20);
}
.bg-dots {
  opacity: 0.18;
  mask-image: radial-gradient(ellipse at 50% 30%, black 0%, transparent 70%);
  -webkit-mask-image: radial-gradient(ellipse at 50% 30%, black 0%, transparent 70%);
}
.sleigh-btn {
  display: block;
  transform: translateY(-1.75rem);
  -webkit-tap-highlight-color: transparent;
}
.sleigh {
  width: 9rem;
  aspect-ratio: 4 / 5;
}
.stat-speed {
  right: -1.25rem;
  bottom: -1.6rem;
}
.stat-speed-label {
  margin-top: 0.1rem;
  padding: 0 0.5rem;
  border-radius: 999px;
  background: var(--c-red);
  font-size: 0.7rem;
  font-weight: 900;
  line-height: 1.4;
  letter-spacing: 0.15em;
  color: var(--c-white);
}
.stat-speed :deep(.gauge) {
  width: 4.6rem;
}
.headline {
  text-shadow: 0 3px 0 var(--c-red);
}

.tag {
  transform-origin: top center;
}
.tag-inner {
  position: relative;
  border: 3px solid var(--c-white);
  border-radius: 1.8rem;
  background:
    radial-gradient(circle, var(--c-white-20) 0.6px, transparent 0.9px) 0 0 / 3px 3px,
    var(--c-green);
  box-shadow:
    0 7px 0 var(--c-black),
    0 12px 24px var(--c-black-60);
  animation: tag-swing 4s ease-in-out infinite;
}
@keyframes tag-swing {
  0%,
  100% {
    transform: rotate(-1.5deg);
  }
  50% {
    transform: rotate(1.5deg);
  }
}
.score {
  font-size: var(--fs-display);
  text-shadow:
    0 4px 0 var(--c-red),
    0 7px 0 var(--c-black);
}
.home-btn {
  top: 0.75rem;
  left: 0.75rem;
  width: 2.75rem;
  height: 2.75rem;
  color: var(--c-white);
}
.home-btn:active {
  transform: scale(0.9);
}
.stat-gifts {
  bottom: -1.4rem;
  left: -1rem;
  width: 4.6rem;
  height: 3.6rem;
}
.stat-gift {
  position: absolute;
  bottom: 0;
  filter: drop-shadow(0 3px 0 var(--c-black-60));
}
.stat-gift-back {
  left: 1.7rem;
  width: 2.3rem;
  height: 2.3rem;
  transform: rotate(12deg);
}
.stat-gift-front {
  left: 0;
  width: 3.1rem;
  height: 3.1rem;
  transform: rotate(-10deg);
}
.stat {
  border: 2px solid var(--c-white-20);
  border-radius: 1rem;
  background: var(--c-black-60);
}
</style>
