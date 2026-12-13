<style lang="scss" scoped src="./stats.scss"></style>

<template>
    <section class="stats-container">
        <div class="header">
            C.A.T.S Data Archive
        </div>
        <div class="stats-content">
            <Terminal
                v-if="!showStats"
                welcomeMessage="Welcome to the C.A.T.S Data Archive. Please login..."
                prompt="~">
            </Terminal>
            <template v-else>
                <div class="timeline-container">
                    <div> Historical Timeline </div>
                    <Timeline
                        :value="events"
                        layout="horizontal"
                        align="top">
                        <template #opposite="slotProps">
                            <span class="date"> {{ slotProps.item.date }} </span>
                        </template>
                        <template #content="slotProps">
                            {{ slotProps.item.label }}
                        </template>
                    </Timeline>
                </div>
                <div class="composition-container">
                    <Card>
                        <template #content>
                            <div class="composition-header cats-count">
                                0
                            </div>
                            <div class="composition-item">
                                Active Units
                            </div>
                        </template>
                    </Card>
                    <Card>
                        <template #content>
                            <div class="composition-header aerocats-count">
                                0
                            </div>
                            <div class="composition-item">
                                Aerocats
                            </div>
                        </template>
                    </Card>
                    <Card>
                        <template #content>
                            <div class="composition-header landcats-count">
                                0
                            </div>
                            <div class="composition-item">
                                Landcats
                            </div>
                        </template>
                    </Card>
                    <Card>
                        <template #content>
                            <div class="composition-header protos-count">
                                0
                            </div>
                            <div class="composition-item">
                                Protos
                            </div>
                        </template>
                    </Card>
                </div>
                <div class="ownership-charts">
                    <div class="section-header">
                        C.A.T.S Composition
                    </div>
                    <div class="cats-ownership-charts"> 
                        <Card>
                            <template #content>
                                <Chart
                                    type="venn"
                                    :data="compositionVenndiagramData">
                                </Chart>
                            </template>
                        </Card>
                        <Card>
                            <template #content>
                                <Chart
                                    type="bar"
                                    :data="catsPerPersonData">
                                </Chart>
                            </template>
                        </Card>
                        <Card>
                            <template #content>
                                <Chart
                                    type="bar"
                                    :data="outdatedPercentageChartData"
                                    :options="outdatedChartOptions">
                                </Chart>
                            </template>
                        </Card>
                    </div>
                </div>
                <div class="fill-rate-charts">
                    <div class="section-header">
                        C.A.T.S Optional Data Fill Rate
                    </div>
                    <div class="fill-rate-charts-content">
                        <Card>
                            <template #content>
                                <Chart type="bar" :data="aerocatOptionalFieldFillRate">
                                </Chart>
                            </template>
                        </Card>
                        <Card>
                            <template #content>
                                <Chart type="bar" :data="landcatOptionalFieldFillRate">
                                </Chart>
                            </template>
                        </Card>
                        <Card>
                            <template #content>
                                <Chart type="bar" :data="protoOptionalFieldFillRate">
                                </Chart>
                            </template>
                        </Card>
                    </div>
                </div>
            </template>
        </div>
    </section>
</template>

<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, nextTick, ref } from 'vue';
import { Chart as ChartJS, type ChartOptions, type TooltipItem } from 'chart.js';
import { VennDiagramController, ArcSlice, extractSets } from 'chartjs-chart-venn';
import type { Aerocat } from '@/models/aerocat.model';
import type { Landcat } from '@/models/landcat.model';
import type { Proto } from '@/models/proto.model';
import Terminal from 'primevue/terminal';
import TerminalService from 'primevue/terminalservice';
import Card from '@/components/card/card.vue';
import Chart from 'primevue/chart';
import Timeline from 'primevue/timeline';
import { useCatsStore } from '@/store';
import { storeToRefs } from 'pinia';
import { gsap } from 'gsap';
import { token } from '@/helper/token.helper';

ChartJS.register(VennDiagramController, ArcSlice);
ChartJS.defaults.color = token('--text-3', '#a0a8b0');
ChartJS.defaults.borderColor = "rgba(255, 255, 255, 0.08)";
ChartJS.defaults.font.family = "'SFMono-Regular', Menlo, ui-monospace, monospace";

const cats$ = useCatsStore();
const { cats, aerocats, landcats, protos } = storeToRefs(cats$);

const loggedIn = ref(false);
const showStats = ref(false);

function commandHandler(text: string) {
    let response = "";
    let argsIndex = text.indexOf(' ');
    let command = argsIndex !== -1 ? text.substring(0, argsIndex) : text;

    switch (command) {
        case 'login':
            if (text.substring(argsIndex + 1).trim().toLowerCase() === 'dr.presto') {
                response = 'Welcome Dr. Presto...';
                loggedIn.value = true;
            } else {
                response = 'Login denied...';
            }

            break;
        case 'stats':
            if (!loggedIn.value) {
                response = 'You must login to see stats!';
                break;
            }
            response = 'Showing all data for C.A.T.S...';
            showStats.value = true;
            nextTick(() => {
                loadStats();
            }) 
            break;
        default:
            response = "Unknown command: " + command;
    }
    
    TerminalService.emit('response', response);
};

// { label: '', date: '' },
const events = [
    // January 2025
    { label: 'Discord server officially opened, species semi-open launch, WIX site activated', date: '01/10/2025' },
    { label: 'AEROCATS & LANDCATS registration system', date: '01/14/2025' },
    { label: 'Proto 1.0 Type P revealed', date: '01/23/2025' },

    // March 2025
    { label: 'LANDCATS management transferred to Presto; 2nd revision sheets for AEROCATS & LANDCATS released', date: '03/15/2025' },
    { label: 'Official CATS Bluesky news channel opened', date: '03/19/2025' },

    // June 2025

    { label: 'Lore released along with Welcome and Advanced Guides', date: '06/15/2025' },
    { label: 'PROTO 2.0 and industrial models revealed', date: '06/16/2025' },
    { label: 'Lore short story collection released', date: '06/26/2025' },

    // August 2025
    { label: 'PROTO registration system', date: '08/13/2025' },
    { label: 'New website officially launched', date: '08/18/2025' },

    // October 2025
    { label: 'AEROCATS & LANDCATS Species Rework', date: '10/24/2025' }
];

function loadStats() {
    gsap.to('.cats-count', {
        innerText: cats.value?.length,
        duration: 2,
        ease: 'power1.out',
        snap: {
            innerText: 1
        }
    });

    gsap.to('.aerocats-count', {
        innerText: aerocats.value?.length,
        duration: 2,
        ease: 'power1.out',
        snap: {
            innerText: 1
        }
    });

    gsap.to('.landcats-count', {
        innerText: landcats.value?.length,
        duration: 2,
        ease: 'power1.out',
        snap: {
            innerText: 1
        }
    });

    gsap.to('.protos-count', {
        innerText: protos.value?.length,
        duration: 2,
        ease: 'power1.out',
        snap: {
            innerText: 1
        }
    });
}

const compositionVenndiagramData = computed(() => {
    const aerocatCreators = new Set(aerocats.value.map(a => a.creator?.name ?? 'Unknown'));
    const landcatCreators = new Set(landcats.value.map(a => a.creator?.name ?? 'Unknown'));
    const protosCreators = new Set(protos.value.map(a => a.creator?.name ?? 'Unknown'));

    return extractSets(
        [
            { label: 'Aerocat', values: [...aerocatCreators] },
            { label: 'Landcat', values: [...landcatCreators] },
            { label: 'Proto', values: [...protosCreators] },
        ],
        {
            label: 'Ownership Overlap of CAT Types',
        }
    );
});

const catsPerPersonData = computed(() => {
    // Count cats per person
    const ownerCounts: Record<string, number> = {};
    cats.value.forEach(cat => {
        const ownerName = cat.creator?.name ?? 'Unknown';
        ownerCounts[ownerName] = (ownerCounts[ownerName] || 0) + 1;
    });

    // Count occurrences of each cat count
    const countOccurrences: Record<number, number> = {};
    Object.values(ownerCounts).forEach(count => {
        countOccurrences[count] = (countOccurrences[count] || 0) + 1;
    });

    // Prepare chart data: x = number of cats, y = number of people with that count
    const sortedCounts = Object.keys(countOccurrences).map(Number).sort((a, b) => a - b);

    return {
        labels: sortedCounts,
        datasets: [
            {
                label: 'C.A.T.S per Person',
                data: sortedCounts.map(count => countOccurrences[count]),
                backgroundColor: 'rgba(139, 92, 246, 0.5)'
            }
        ]
    };
});

const aerocatOptionalFieldFillRate = computed(() => {
    const fields = [
        'copilot',
        'faction',
        'description',
        'weight',
        'height',
        'equipment'
    ];
    const typedFields = fields as (keyof Aerocat)[];

    const fillRates = typedFields.map(field => {
        if (!aerocats.value.length) return 0;
        const filled = aerocats.value.filter(a => {
            const val = a[field];
            if (Array.isArray(val)) return val.length > 0;
            return val !== undefined && val !== null && val !== '';
        }).length;
        return (filled / aerocats.value.length) * 100;
    });

    return {
        labels: fields,
        datasets: [
            {
                label: 'Aerocat Field Fill Rate (%)',
                data: fillRates,
                backgroundColor: token('--blue', '#00aaff')
            }
        ]
    };
});

const landcatOptionalFieldFillRate = computed(() => {
    const fields = [
        'crewmate',
        'faction',
        'description',
        'weight',
        'height',
        'equipment'
    ];
    const typedFields = fields as (keyof Landcat)[];

    const fillRates = typedFields.map(field => {
        if (!landcats.value.length) return 0;
        const filled = landcats.value.filter(a => {
            const val = a[field];
            if (Array.isArray(val)) return val.length > 0;
            return val !== undefined && val !== null && val !== '';
        }).length;
        return (filled / landcats.value.length) * 100;
    });

    return {
        labels: fields,
        datasets: [
            {
                label: 'Landcat Field Fill Rate (%)',
                data: fillRates,
                backgroundColor: token('--green', '#00ff88')
            }
        ]
    };
});

const protoOptionalFieldFillRate = computed(() => {
    const fields = [
        'faction',
        'description',
        'weight',
        'height',
        'equipment'
    ];
    const typedFields = fields as (keyof Proto)[];

    const fillRates = typedFields.map(field => {
        if (!protos.value.length) return 0;
        const filled = protos.value.filter(a => {
            const val = a[field];
            if (Array.isArray(val)) return val.length > 0;
            return val !== undefined && val !== null && val !== '';
        }).length;
        return (filled / protos.value.length) * 100;
    });

    return {
        labels: fields,
        datasets: [
            {
                label: 'Proto Field Fill Rate (%)',
                data: fillRates,
                backgroundColor: token('--silver', '#c0c0c0')
            }
        ]
    };
});

const outdatedPercentageChartData = computed(() => {
    const aerocatTotal = aerocats.value?.length || 0;
    const landcatTotal = landcats.value?.length || 0;

    const aerocatOutdated = aerocatTotal > 0 ? (aerocats.value.filter(a => a.outdated === true).length / aerocatTotal) * 100 : 0;
    const landcatOutdated = landcatTotal > 0 ? (landcats.value.filter(a => a.outdated === true).length / landcatTotal) * 100 : 0;

    return {
        labels: ['Aerocats', 'Landcats'],
        datasets: [
            {
                label: 'Outdated Percentage (%)',
                data: [aerocatOutdated, landcatOutdated],
                backgroundColor: [token('--blue', '#00aaff'), token('--green', '#00ff88')]
            }
        ]
    };
});

const outdatedChartOptions: ChartOptions<'bar'> = {
    scales: {
        y: {
            beginAtZero: true,
            max: 100,
            ticks: {
                callback: (value: string | number) => `${value}%`
            }
        }
    },
    plugins: {
        tooltip: {
            callbacks: {
                label: (context: TooltipItem<'bar'>) => {
                    const parsed = context.parsed;
                    const v = typeof parsed === 'object' && parsed !== null ? parsed.y : parsed;
                    return `${Number(v).toFixed(2)}%`;
                }
            }
        }
    }
};



onMounted(() => {
    TerminalService.on('command', commandHandler);
});

onBeforeUnmount(() => {
    TerminalService.off('command', commandHandler);
});

</script>