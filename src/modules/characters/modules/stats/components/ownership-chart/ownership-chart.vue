<style lang="scss" scoped src="./ownership-chart.scss"></style>

<template>
    <div class="ownership-chart">
        <canvas
            ref="canvas"
            role="img"
            aria-label="How many people own each mix of Aerocats, Landcats and Protos"></canvas>
    </div>
</template>

<script setup lang="ts">
import { Chart, LinearScale, Tooltip } from 'chart.js';
import { color } from 'chart.js/helpers';
import { ArcSlice, EulerDiagramController, extractSets } from 'chartjs-chart-venn';
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue';

import { token } from '@/helper/token.helper';
import type { Cat } from '@/models/cat.model';
import { useCatsStore } from '@/store';

Chart.register(EulerDiagramController, ArcSlice, LinearScale, Tooltip);

const cats$ = useCatsStore();
const canvas = useTemplateRef('canvas');

let chart: { destroy(): void } | undefined;

onMounted(async () => {
    await cats$.initialize();
    if (!canvas.value) {
        return;
    }

    const aerocat = token('--blue');
    const landcat = token('--green');
    const proto = token('--silver');
    const font = { family: token('--font-mono'), size: 12 };

    const data = extractSets(
        [
            { label: 'Aero', values: creatorNames(cats$.aerocats) },
            { label: 'Land', values: creatorNames(cats$.landcats) },
            { label: 'Proto', values: creatorNames(cats$.protos) },
        ],
        { label: 'People' },
    );

    chart = new Chart(canvas.value, {
        type: 'euler',
        data: {
            labels: data.labels,
            datasets: [
                {
                    ...data.datasets[0],
                    // Same order as the areas: the three species, then where they overlap
                    backgroundColor: [
                        mixColors([aerocat], 0.14),
                        mixColors([landcat], 0.14),
                        mixColors([proto], 0.14),
                        mixColors([aerocat, landcat], 0.28),
                        mixColors([aerocat, proto], 0.28),
                        mixColors([landcat, proto], 0.28),
                        // The three overlaps above already stack up here and blend
                        'transparent',
                    ],
                    // Overlaps have no outline of their own, so the circles stay unbroken
                    borderColor: [aerocat, landcat, proto, ...Array(4).fill('transparent')],
                    borderWidth: 1.5,
                },
            ],
        },
        options: {
            maintainAspectRatio: false,
            // Room for the labels, which sit outside the circles
            layout: { padding: { left: 40, right: 40 } },
            plugins: {
                tooltip: {
                    // The default tooltip lists every creator's name
                    callbacks: {
                        label: ({ dataIndex }) =>
                            ` ${data.labels[dataIndex]}: ${data.datasets[0].data[dataIndex].value} people`,
                    },
                },
            },
            scales: {
                x: { ticks: { color: token('--text'), font } },
                y: { ticks: { color: token('--text-2'), font } },
            },
        },
    });
});

onBeforeUnmount(() => chart?.destroy());

// Averages the colors, so blue and green make a blue-green
function mixColors(colors: string[], opacity: number) {
    const [first, ...others] = colors.map((value) => color(value));
    others.forEach((other, index) => first.mix(other, (index + 1) / (index + 2)));
    return first.alpha(opacity).rgbString();
}

function creatorNames(list: Cat[]) {
    return [...new Set(list.map((cat) => cat.creator?.name ?? 'Unknown'))];
}
</script>
