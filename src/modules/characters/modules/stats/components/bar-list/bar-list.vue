<style lang="scss" scoped src="./bar-list.scss"></style>

<template>
    <ul class="bar-list">
        <li
            v-for="bar in bars"
            :key="bar.label"
            class="bar">
            <span>{{ bar.label }}</span>
            <div class="track">
                <div
                    class="fill"
                    :style="{ width: `${(bar.value / highest) * 100}%` }"></div>
            </div>
            <span class="value">{{ bar.value }}{{ percent ? '%' : '' }}</span>
        </li>
    </ul>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import type { ChartItem } from '@/models/chart-item.model';

const { bars, percent } = defineProps<{
    bars: ChartItem[];
    percent?: boolean;
}>();

// Percentages fill up to 100. Counts fill up to the biggest one.
const highest = computed(() => (percent ? 100 : Math.max(...bars.map((bar) => bar.value), 1)));
</script>
