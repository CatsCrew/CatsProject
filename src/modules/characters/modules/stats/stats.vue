<style lang="scss" scoped src="./stats.scss"></style>

<template>
    <div class="stats-container">
        <div class="stats-header">
            <SectionHeader title="Data archive" />
            <div class="actions">
                <Button
                    variant="secondary"
                    :to="{ name: RouteNames.Registry }">
                    <i class="ti ti-arrow-left"></i>
                    Back to registry
                </Button>
                <Button :to="{ name: RouteNames.AddUnit }">
                    <i class="ti ti-plus"></i>
                    Add a unit
                </Button>
            </div>
        </div>

        <div class="unit-counts">
            <div
                v-for="count in unitCounts"
                :key="count.label"
                class="unit-card"
                :class="count.type">
                <span class="label">{{ count.label }}</span>
                <span class="unit-count">{{ count.value }}</span>
            </div>
        </div>

        <SectionHeader
            title="Charts"
            :level="HeaderLevel.Section" />
        <div class="charts">
            <Panel class="chart">
                <span class="label">C.A.T.S per person</span>
                <ColumnChart :columns="catsPerPerson" />
            </Panel>

            <Panel class="chart">
                <span class="label">Ownership overlap of cat types</span>
                <OwnershipChart />
            </Panel>

            <Panel class="chart models">
                <span class="label">Models by species</span>
                <div class="model-lists">
                    <div
                        v-for="species in modelsBySpecies"
                        :key="species.label"
                        class="model-list"
                        :class="species.type">
                        <h3 class="species-name">{{ species.label }}</h3>
                        <BarList :bars="species.models.slice(0, MODELS_SHOWN)" />
                        <p class="note">
                            {{ species.models.length }} different models across
                            {{ species.units }} units
                        </p>
                    </div>
                </div>
            </Panel>

            <Panel class="chart">
                <span class="label">Biggest factions</span>
                <BarList :bars="biggestFactions" />
            </Panel>

            <Panel class="chart">
                <span class="label">New units, last 12 months</span>
                <ColumnChart :columns="newUnits" />
            </Panel>

            <Panel class="chart">
                <span class="label">Optional field fill rate (%)</span>
                <BarList
                    :bars="fillRates"
                    percent />
            </Panel>

            <Panel class="chart">
                <span class="label">Legacy units (%)</span>
                <div class="legacy">
                    <div
                        class="donut"
                        :style="{ '--percent': `${legacyPercent}%` }">
                        <span class="donut-value">{{ legacyPercent }}%</span>
                    </div>
                    <div class="legend">
                        <span class="legend-item legacy-item">Legacy</span>
                        <span class="legend-item">Current</span>
                    </div>
                </div>
            </Panel>
        </div>

        <div class="project-log">
            <SectionHeader
                title="Project log"
                :level="HeaderLevel.Section" />
            <ol class="log">
                <li
                    v-for="entry in projectLog"
                    :key="entry.date"
                    class="log-entry">
                    <time class="log-date">{{ entry.date }}</time>
                    <span>{{ entry.label }}</span>
                </li>
            </ol>
        </div>
    </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { computed } from 'vue';

import { groupModels } from '@/helper/group-models.helper';
import type { Cat } from '@/models/cat.model';
import type { ChartItem } from '@/models/chart-item.model';
import { HeaderLevel } from '@/models/header-level.enum';
import { RouteNames } from '@/route-names';
import { useCatsStore } from '@/store';
import Button from '@/ui/button/button.vue';
import Panel from '@/ui/panel/panel.vue';
import SectionHeader from '@/ui/section-header/section-header.vue';

import BarList from './components/bar-list/bar-list.vue';
import ColumnChart from './components/column-chart/column-chart.vue';
import OwnershipChart from './components/ownership-chart/ownership-chart.vue';
import { projectLog } from './project-log';

const MAX_PER_PERSON = 6;
const MODELS_SHOWN = 7;
const MONTHS_SHOWN = 12;
const EMPTY_FACTIONS = ['unknown', 'n/a'];

const { cats, aerocats, landcats, protos } = storeToRefs(useCatsStore());

const unitCounts = computed(() => [
    { label: 'Total units', type: '', value: cats.value.length },
    { label: 'Aerocats', type: 'aerocat', value: aerocats.value.length },
    { label: 'Landcats', type: 'landcat', value: landcats.value.length },
    { label: 'Protos', type: 'proto', value: protos.value.length },
]);

// How many people own 1 cat, 2 cats, and so on. The last column is "6 or more".
const catsPerPerson = computed(() => {
    const catsByCreator = countBy(cats.value.map((cat) => cat.creator?.name));
    const people = Array<number>(MAX_PER_PERSON).fill(0);
    catsByCreator.forEach(({ value }) => people[Math.min(value, MAX_PER_PERSON) - 1]++);

    return people.map((value, index) => ({
        label: index + 1 === MAX_PER_PERSON ? `${MAX_PER_PERSON}+` : `${index + 1}`,
        value,
    }));
});

const modelsBySpecies = computed(() =>
    [
        { label: 'Aerocats', type: 'aerocat', list: aerocats.value },
        { label: 'Landcats', type: 'landcat', list: landcats.value },
        { label: 'Protos', type: 'proto', list: protos.value },
    ].map(({ label, type, list }) => ({
        label,
        type,
        units: list.length,
        models: groupModels(list.map((cat) => cat.model)),
    })),
);

const biggestFactions = computed(() =>
    countBy(cats.value.filter(hasFaction).map((cat) => cat.faction)).slice(0, 6),
);

const newUnits = computed(() => {
    const today = new Date();
    return Array.from({ length: MONTHS_SHOWN }, (_, index) => {
        const monthsAgo = MONTHS_SHOWN - 1 - index;
        const date = new Date(today.getFullYear(), today.getMonth() - monthsAgo, 1);
        const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        return {
            label: date.toLocaleString('en', { month: 'short' }),
            value: cats.value.filter((cat) => cat.dateAdded?.startsWith(month)).length,
        };
    });
});

const fillRates = computed(() => [
    // Only Aerocats have a copilot, so it isn't measured against every cat
    { label: 'COPILOT', value: percentOf(aerocats.value, (cat) => !!cat.copilot) },
    { label: 'WEIGHT', value: percentOf(cats.value, (cat) => !!cat.weight) },
    { label: 'HEIGHT', value: percentOf(cats.value, (cat) => !!cat.height) },
    { label: 'FACTION', value: percentOf(cats.value, hasFaction) },
    { label: 'STORIES', value: percentOf(cats.value, (cat) => !!cat.stories?.length) },
]);

const legacyPercent = computed(() => percentOf(cats.value, (cat) => !!cat.outdated));

// Counts matching names, biggest first. "Black Void" and "Black void" count as the same.
function countBy(names: (string | undefined)[]) {
    const counts = new Map<string, ChartItem>();
    names.forEach((name) => {
        const label = name?.trim() || 'Unknown';
        const key = label.toLowerCase();
        const item = counts.get(key) ?? { label, value: 0 };
        item.value++;
        counts.set(key, item);
    });
    return [...counts.values()].sort((a, b) => b.value - a.value);
}

function hasFaction(cat: Cat) {
    const faction = cat.faction?.trim().toLowerCase();
    return !!faction && !EMPTY_FACTIONS.includes(faction);
}

function percentOf<T>(list: T[], matches: (item: T) => boolean) {
    return list.length ? Math.round((list.filter(matches).length / list.length) * 100) : 0;
}
</script>
