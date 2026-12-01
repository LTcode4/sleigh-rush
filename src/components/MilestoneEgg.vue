<template>
  <div class="milestone-egg flex flex-col items-center">
    <div class="egg-scene relative w-full">
      <div v-if="main.id !== 'moon' && main.id !== 'earth'" class="egg-moon absolute">
        <DottedMoon color="var(--c-white-20)" />
      </div>
      <SnowFall :count="10" />
      <div v-if="main.id === 'moon'" class="egg-main relative mx-auto">
        <div class="egg-moon-ground absolute">
          <DottedMoon />
        </div>
        <DotShape :parts="main.art" :step="2.2" :delay="0.9" class="absolute inset-0" />
      </div>
      <DotShape
        v-else
        :parts="main.art"
        :step="2.2"
        :delay="0.3"
        class="egg-main relative mx-auto" />
    </div>

    <p class="mt-4 text-title font-black leading-snug">
      <template v-if="distanceText">
        {{ t('egg.distanceLead') }}{{ distanceText.lead }}<br />
        <span class="text-red">{{ distanceText.name }}</span>
        <span class="ml-1 text-body font-bold text-white/60">{{ distanceText.label }}</span>
      </template>
      <template v-else-if="speedText">
        {{ t('egg.speedLead') }}<br />
        <span class="text-red">{{ speedText.name }}</span>
        {{ t('egg.speedTail') }}<br />
        <span class="text-body font-bold text-white/60">{{ topSpeedLine }}</span>
      </template>
    </p>

    <div
      v-if="distance && speed && speedText"
      class="egg-speed mt-4 flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left">
      <DotShape :parts="speed.art" :step="4" :delay="1.2" class="egg-speed-art shrink-0" />
      <p class="text-body leading-snug">
        {{ topSpeedLine }}<br />
        {{ t('egg.fasterBefore') }}<span class="font-black text-red">{{ speedText.name }}</span
        >{{ t('egg.fasterAfter') }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import DotShape from 'components/DotShape.vue';
import DottedMoon from 'components/DottedMoon.vue';
import SnowFall from 'components/SnowFall.vue';
import {
  DISTANCE_MILESTONES,
  SPEED_MILESTONES,
  formatBig,
  milestoneText,
  reachedMilestone,
} from 'src/game/milestones';
import { t } from 'src/i18n';

const props = defineProps<{ distanceKm: number; topSpeed: number }>();

const distance = computed(() => reachedMilestone(DISTANCE_MILESTONES, props.distanceKm));
const speed = computed(() => reachedMilestone(SPEED_MILESTONES, props.topSpeed));
const main = computed(() => distance.value ?? speed.value ?? SPEED_MILESTONES[0]);
const distanceText = computed(() => (distance.value ? milestoneText(distance.value) : null));
const speedText = computed(() => (speed.value ? milestoneText(speed.value) : null));
const topSpeedLine = computed(() => t('egg.topSpeed', { value: formatBig(props.topSpeed) }));
</script>

<style scoped>
.egg-scene {
  height: 13rem;
}
.egg-moon {
  top: 0.5rem;
  right: 0.5rem;
  width: 2.6rem;
  height: 2.6rem;
}
.egg-main {
  width: 13rem;
  height: 13rem;
}
.egg-moon-ground {
  left: 15.3%;
  top: 41.3%;
  width: 69.4%;
  aspect-ratio: 1;
  animation: moon-in 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.2s both;
}
@keyframes moon-in {
  from {
    opacity: 0;
    transform: translateY(20%);
  }
}
.egg-speed {
  border: 2px solid var(--c-white-20);
}
.egg-speed-art {
  width: 3.5rem;
  height: 3.5rem;
}
</style>
