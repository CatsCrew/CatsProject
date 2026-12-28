<style lang="scss" scoped src="./assets.scss"></style>

<template>
    <div class="assets-container">
        <SectionHeader title="Assets"></SectionHeader>
        <div class="assets-content">
            <nav class="menu">
                <ul>
                    <li
                        :class="{ active: catType === CatType.Aerocat }"
                        @click="onCatTypeSelected(CatType.Aerocat)">
                        AEROCATS
                        <span class="nav-count">{{ assets[CatType.Aerocat]?.length }}</span>
                    </li>
                    <li
                        :class="{ active: catType === CatType.Landcat }"
                        @click="onCatTypeSelected(CatType.Landcat)">
                        LANDCATS
                        <span class="nav-count">{{ assets[CatType.Landcat]?.length }}</span>
                    </li>
                    <li
                        :class="{ active: catType === CatType.Proto }"
                        @click="onCatTypeSelected(CatType.Proto)">
                        PROTOS
                        <span class="nav-count">{{ assets[CatType.Proto]?.length }}</span>
                    </li>
                </ul>
            </nav>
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
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { CatType } from '@/models/cat-type.enum';
import { useCatsStore } from '@/store';
import Card from '@/ui/card/card.vue';
import SectionHeader from '@/ui/section-header/section-header.vue';

const cat$ = useCatsStore();
const { assets } = storeToRefs(cat$);

const router$ = useRouter();
const route$ = useRoute();

const catType = ref(CatType.Aerocat);
const selectedAssets = computed(() => assets.value[catType.value]);

function updateRouteQuery() {
    router$.replace({
        query: {
            type: catType.value,
        },
    });
}

function onCatTypeSelected(selectedCatType: CatType) {
    catType.value = selectedCatType;
    updateRouteQuery();
}

onMounted(() => {
    const validCatTypes = Object.values(CatType);

    const queryCat = route$.query.type;
    if (validCatTypes.includes(queryCat as CatType)) {
        catType.value = queryCat as CatType;
    }
});
</script>
