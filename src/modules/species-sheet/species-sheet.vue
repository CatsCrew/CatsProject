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
                    <div
                        class="sheet-rail"
                        ref="rail">
                        <div
                            class="img-preview"
                            v-for="(image, index) in images"
                            :key="image.path">
                            <Thumbnail
                                class="preview-sheet-img"
                                :class="[catType, { active: index === pageIndex }]"
                                :image="image"
                                @click="goToImage(index)" />
                            <span class="index">{{ NumberHelper.formatTo2Number(index) }}</span>
                        </div>
                    </div>
                    <div class="sheet-viewer">
                        <div class="viewer-header">
                            <span class="header"> {{ catType }} SHEET · {{ language }} </span>
                            <span class="count"> PAGE {{ pageIndex + 1 }} / {{ pages }} </span>
                        </div>
                        <div
                            class="viewer-image-panel"
                            ref="image-panel">
                            <Button
                                variant="secondary"
                                size="icon"
                                @click="progressSheetImage(-1)">
                                <i class="ti ti-chevron-left"></i>
                            </Button>
                            <img
                                class="viewer-img"
                                :class="catType"
                                :src="selectedImage?.path"
                                @click="openLightbox()" />
                            <Button
                                variant="secondary"
                                size="icon"
                                @click="progressSheetImage(1)">
                                <i class="ti ti-chevron-right"></i>
                            </Button>
                        </div>
                        <div class="viewer-panel">
                            <Button
                                variant="secondary"
                                @click="progressSheetImage(-1)">
                                <i class="ti ti-chevron-left"></i>PREV
                            </Button>
                            <Button
                                variant="secondary"
                                @click="progressSheetImage(1)">
                                NEXT <i class="ti ti-chevron-right"></i>
                            </Button>
                        </div>
                        <div class="viewer-actions">
                            <Button
                                variant="secondary"
                                @click="openLightbox">
                                OPEN FULL SCREEN
                            </Button>
                            <Button
                                variant="secondary"
                                @click="download">
                                DOWNLOAD THIS PAGE
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <Lightbox
            v-model:index="lightboxIndex"
            :images="images"
            title="Species sheet"
            :subtitle="`${catType} · ${language}`"
            :type="catType">
        </Lightbox>
    </div>
</template>

<script setup lang="ts">
import { Language } from '@models/language.enum';
import { useSwipe } from '@vueuse/core';
import { storeToRefs } from 'pinia';
import { computed, onMounted, onUnmounted, ref, useTemplateRef } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import Lightbox from '@/components/lightbox/lightbox.vue';
import { NumberHelper } from '@/helper/number.helper';
import { CatType } from '@/models/cat-type.enum';
import { useCatsStore } from '@/store';
import Button from '@/ui/button/button.vue';
import SectionHeader from '@/ui/section-header/section-header.vue';
import Thumbnail from '@/ui/thumbnail/thumbnail.vue';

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

const rail$ = useTemplateRef('rail');
const imagePanel$ = useTemplateRef('image-panel');

const lightboxOpen = ref(false);

// Shares the page number, so closing the lightbox leaves you on the page you were viewing.
const lightboxIndex = computed<number | null>({
    get: () => (lightboxOpen.value ? pageIndex.value : null),
    set: (index) => {
        lightboxOpen.value = index !== null;
        if (index !== null) {
            goToImage(index);
        }
    },
});

// const wipLanguagesPerCatType = {
//     [CatType.Aerocat]: [],
//     [CatType.Landcat]: [],
//     [CatType.Proto]: [],
// };

useSwipe(imagePanel$, {
    onSwipeEnd(_event, direction) {
        if (direction === 'left') {
            progressSheetImage(1);
        }

        if (direction === 'right') {
            progressSheetImage(-1);
        }
    },
});

function setupKeyEvents(event: KeyboardEvent) {
    // dont let it do stuff while the image viewer is open
    if (lightboxOpen.value) {
        return;
    }

    if (event.code !== 'ArrowLeft' && event.code !== 'ArrowRight') {
        return;
    }

    if (selectedImage.value) {
        const dir = event.code === 'ArrowLeft' ? -1 : 1;
        progressSheetImage(dir);
    }
}

function updateFilters(filters: { type?: CatType; language?: string }) {
    if (catType !== prevCatType) {
        pageIndex.value = 0;
    }

    let { type, language } = { ...route$.query, ...filters };

    if (type && language) {
        const languagesOfNextType = Object.keys(speciesSheets.value[type!] ?? {});
        if (!languagesOfNextType.includes(language)) {
            language = Language.English;
        }
    }

    router$.replace({ query: { type, language } });
}

function onLanguageSelected(language: string): void {
    updateFilters({ language: language });
    prevCatType.value = catType.value;
}

function centerThumbnail() {
    const thumbnail = rail$.value?.children[pageIndex.value] as HTMLElement;
    if (!rail$.value || !thumbnail) {
        return;
    }
    rail$.value.scrollTo({
        top: thumbnail.offsetTop - (rail$.value.clientHeight - thumbnail.offsetHeight) / 2,
        left: thumbnail.offsetLeft - (rail$.value.clientWidth - thumbnail.offsetWidth) / 2,
        behavior: 'smooth',
    });
}

function progressSheetImage(step: number) {
    pageIndex.value =
        (((pageIndex.value + step) % images.value.length) + images.value.length) %
        images.value.length;
    centerThumbnail();
}

function goToImage(index: number) {
    pageIndex.value = index;
    centerThumbnail();
}

function openLightbox() {
    lightboxOpen.value = true;
}

onMounted(() => {
    document.addEventListener('keyup', setupKeyEvents);
});

onUnmounted(() => {
    document.removeEventListener('keyup', setupKeyEvents);
});
</script>
