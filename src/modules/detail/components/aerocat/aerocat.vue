<style lang="scss" scoped src="./aerocat.scss"></style>

<template>
    <BaseCat
        :cat="cat"
        :is-mobile="isMobile">
        <template
            v-if="kpiItems?.length"
            #kpi>
            <div class="kpi-container">
                <div class="divider"></div>
                <div class="kpi">
                    <template
                        v-for="(item, index) in kpiItems"
                        :key="item.label">
                        <div class="kpi-item">
                            <span class="kpi-header">{{ item.label }}</span>
                            <RouterLink
                                v-if="item.route"
                                :to="item.route"
                                class="kpi-value">
                                {{ item.value }}
                            </RouterLink>
                            <template v-else-if="item.redact">
                                <ScrambleText></ScrambleText>
                            </template>
                            <span
                                v-else
                                class="kpi-value"
                                >{{ item.value }}</span
                            >
                        </div>
                        <div
                            v-if="index < kpiItems.length - 1"
                            class="divider"
                            :class="{ vertical: !isMobile }"></div>
                    </template>
                </div>
                <div class="divider"></div>
            </div>
        </template>
    </BaseCat>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { RouteNames } from '@/app.routes';
import ScrambleText from '@/components/scramble-text/scramble-text.vue';
import { Aerocat } from '@/models/aerocat.model';
import { CatType } from '@/models/cat-type.enum';
import { Option } from '@/models/option.model';

import BaseCat from '../base-cat/base-cat.vue';

const { cat, isMobile } = defineProps<{
    cat: Aerocat;
    isMobile?: boolean;
}>();

const kpiItems = computed(() => {
    const kpis: Option[] = [];

    if (cat.copilot) {
        kpis.push({
            label: 'Copilot',
            value: cat.copilot,
        });
    }

    if (cat.weight || cat.redaction?.weight) {
        kpis.push({
            label: 'Weight',
            value: cat.weight,
            redact: cat.redaction?.weight !== undefined,
        });
    }

    if (cat.height || cat.redaction?.height) {
        kpis.push({
            label: 'Height',
            value: cat.height,
            redact: cat.redaction?.height !== undefined,
        });
    }

    if (cat.faction) {
        kpis.push({
            label: 'Faction',
            value: cat.faction,
        });
    }

    if (cat.linkedCats) {
        kpis.push({
            label: 'Assigned Proto',
            value: cat.linkedCats
                .filter((c) => c.type === CatType.Proto)
                .map((c) => c.name)
                .join(', '),
            route: { name: RouteNames.Character, params: { id: cat.linkedCats[0].id } },
        });
    }

    return kpis;
});
</script>
