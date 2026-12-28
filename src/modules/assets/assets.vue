<style lang="scss" scoped src="./assets.scss"></style>

<template>
    <div class="assets-container">
        <SectionHeader title="Assets"></SectionHeader>
        <div class="assets-content">
            <div
                class="tabs"
                role="tablist">
                <button
                    class="tab"
                    :class="{ active: catType === CatType.Aerocat }"
                    @click="onCatTypeSelected(CatType.Aerocat)">
                    AEROCATS
                    <span class="nav-count">{{ assets[CatType.Aerocat]?.length }}</span>
                </button>
                <button
                    class="tab"
                    :class="{ active: catType === CatType.Landcat }"
                    @click="onCatTypeSelected(CatType.Landcat)">
                    LANDCATS
                    <span class="nav-count">{{ assets[CatType.Landcat]?.length }}</span>
                </button>
                <button
                    class="tab"
                    :class="{ active: catType === CatType.Proto }"
                    @click="onCatTypeSelected(CatType.Proto)">
                    PROTOS
                    <span class="nav-count">{{ assets[CatType.Proto]?.length }}</span>
                </button>
            </div>
            <div class="assets">
                <template
                    v-for="asset in selectedAssets"
                    :key="asset.name">
                    <Card class="asset-card">
                        <template #header>
                            <img
                                :src="asset.url"
                                class="asset-img" />
                        </template>
                        <template #title>
                            <div class="asset-title-container">
                                <span
                                    class="asset-title"
                                    :title="asset.name">
                                    {{ asset.name }}
                                </span>
                                <a
                                    :href="asset.url"
                                    :download="asset.name"
                                    class="asset-download">
                                    <i class="ti ti-download"></i>
                                </a>
                            </div>
                        </template>
                    </Card>
                </template>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { CatType } from '@/models/cat-type.enum';
import { useCatsStore } from '@/store';
import Card from '@/ui/card/card.vue';
import SectionHeader from '@/ui/section-header/section-header.vue';

const cat$ = useCatsStore();
const { assets } = storeToRefs(cat$);

const router$ = useRouter();
const route$ = useRoute();

const catType = computed(
    () =>
        Object.values(CatType).find((catType) => catType === route$.query.type) ?? CatType.Aerocat,
);

const selectedAssets = computed(() => assets.value[catType.value]);

function updateRouteQuery(catType: CatType) {
    router$.replace({
        query: {
            type: catType,
        },
    });
}

function onCatTypeSelected(selectedCatType: CatType) {
    updateRouteQuery(selectedCatType);
}
</script>
