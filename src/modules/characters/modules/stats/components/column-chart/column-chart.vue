<style lang="scss" scoped src="./column-chart.scss"></style>

<template>
    <div class="column-chart">
        <div
            v-for="column in columns"
            :key="column.label"
            class="column">
            <div class="track">
                <span>{{ column.value }}</span>
                <div
                    class="fill"
                    :style="{ '--size': column.value / highest }"></div>
            </div>
            <span class="label">{{ column.label }}</span>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import type { ChartItem } from '@/models/chart-item.model';

const { columns } = defineProps<{
    columns: ChartItem[];
}>();

const highest = computed(() => Math.max(...columns.map((column) => column.value), 1));
</script>
