<style lang="scss" scoped src="./species-sheet.scss"></style>

<template>
    <div class="species-sheet-container">
        <SectionHeader title="Species sheet"></SectionHeader>
        <div class="species-sheet">
            <div
                class="tabs"
                role="tablist">
                <button
                    v-for="tab in tabOptions"
                    class="tab"
                    :class="{ active: catType === tab.type }"
                    @click="updateFilters({ type: tab.type })">
                    {{ tab.type }}
                    <span class="nav-count"> {{ tab.pageCount }} pages</span>
                </button>
            </div>
            <div class="species-sheet-content">
                <div class="language-selection">
                    <div class="language-header">Language</div>
                    <div class="language-choices">
                        <Button
                            v-for="option in languageOptions"
                            :key="option"
                            :variant="option === language ? 'primary' : 'secondary'"
                            @click="onLanguageSelected(option)">
                            {{ option }}
                        </Button>
                    </div>
                </div>
                <div class="sheet">
                    <div class="sheet-rail">
                        <div
                            class="img-preview"
                            v-for="(image, index) in images"
                            :key="index"
                            ref="thumbnails">
                            <img
                                class="preview-sheet-img"
                                :class="[catType, { active: index === pageIndex }]"
                                :src="image"
                                @click="goToImage(index)" />
                            <span class="index">{{ String(index + 1).padStart(2, '0') }}</span>
                        </div>
                    </div>
                    <div class="sheet-viewer">
                        <div class="viewer-header">
                            <span class="header"> {{ catType }} SHEET · {{ language }} </span>
                            <span class="count"> PAGE {{ pageIndex + 1 }} / {{ pages }} </span>
                        </div>
                        <div class="viewer-image-panel">
                            <Button
                                variant="secondary"
                                size="icon"
                                @click="progressSheetImage(-1)">
                                <i class="ti ti-chevron-left"></i>
                            </Button>
                            <img
                                class="viewer-img"
                                :src="selectedImage" />
                            <Button
                                variant="secondary"
                                size="icon"
                                @click="progressSheetImage(1)">
                                <i class="ti ti-chevron-right"></i>
                            </Button>
                        </div>
                        <div class="viewer-actions">
                            <Button variant="secondary"> OPEN FULL SCREEN </Button>
                            <Button variant="secondary"> DOWNLOAD THIS PAGE </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { Language } from '@models/language.enum';
import { storeToRefs } from 'pinia';
import { computed, onMounted, onUnmounted, ref, useTemplateRef } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { CatType } from '@/models/cat-type.enum';
import { useCatsStore } from '@/store';
import Button from '@/ui/button/button.vue';
import SectionHeader from '@/ui/section-header/section-header.vue';

const cat$ = useCatsStore();
const { speciesSheets, speciesSheetByCatAndLanguage } = storeToRefs(cat$);

const router$ = useRouter();
const route$ = useRoute();

const catType = computed(
    () =>
        Object.values(CatType).find((catType) => catType === route$.query.type) ?? CatType.Aerocat,
);
const language = computed(
    () =>
        Object.values(Language).find((language) => language === route$.query.language) ??
        Language.English,
);

const tabOptions = computed(() =>
    Object.values(CatType).map((catType) => ({
        type: catType,
        pageCount: speciesSheets.value[catType]?.[Language.English]?.length ?? 0,
    })),
);

const languageOptions = computed(() => Object.keys(speciesSheets.value[catType.value] ?? {}));

const prevCatType = ref(CatType.Aerocat);
const images = computed(() => speciesSheetByCatAndLanguage.value(catType.value, language.value));
const pages = computed(() => speciesSheets.value[catType.value]?.[Language.English]?.length ?? 0);
const pageIndex = ref(0);
const selectedImage = computed(() => images.value[pageIndex.value]);

const thumbnails = useTemplateRef('thumbnails');

const wipLanguagesPerCatType = {
    [CatType.Aerocat]: [],
    [CatType.Landcat]: [],
    [CatType.Proto]: [],
};

function setupKeyEvents(event: KeyboardEvent) {
    if (event.code !== 'ArrowLeft' && event.code !== 'ArrowRight') {
        return;
    }

    if (selectedImage.value) {
        const dir = event.code === 'ArrowLeft' ? -1 : 1;
        progressSheetImage(dir);
    }
}

function updateFilters(filters: { type?: CatType; language?: string }) {
    const { type, language } = { ...route$.query, ...filters };
    router$.replace({ query: { type, language } });
}

function onLanguageSelected(language: string): void {
    if (catType.value !== prevCatType.value) {
        //     emblaApi.value?.scrollTo(0);
        //     language.value = Language.English;
    }
    prevCatType.value = catType.value;
    updateFilters({ language: language });
}

function progressSheetImage(step: number) {
    pageIndex.value =
        (((pageIndex.value + step) % images.value.length) + images.value.length) %
        images.value.length;
    thumbnails.value?.[pageIndex.value]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function goToImage(index: number) {
    pageIndex.value = index;
}

onMounted(() => {
    document.addEventListener('keyup', setupKeyEvents);
});

onUnmounted(() => {
    document.removeEventListener('keyup', setupKeyEvents);
});
</script>
