<style lang="scss" scoped src="./detail.scss"></style>

<template>
    <div
        v-if="cat"
        class="detail-container"
        :class="cat.type">
        <section class="cover-and-kpi">
            <section class="cover">
                <div class="cover-art">
                    <img
                        v-if="coverImage"
                        class="cover-img"
                        :src="coverImage.path" />
                </div>
                <div class="cover-info">
                    <button
                        class="back-btn"
                        @click="onBack">
                        <i class="ti ti-arrow-left"></i>
                        Back
                    </button>
                    <div class="cover-unit-status">
                        <Tag :type="cat.type!"></Tag>
                        <span class="cover-status"> UNIT FILE // CURRENT </span>
                    </div>
                    <div class="cover-unit">
                        <span class="unit-model">
                            {{ cat.model }}
                        </span>
                        <span class="unit-name">
                            {{ cat.name }}
                        </span>
                    </div>
                    <div class="cover-creator">CREATOR // {{ cat.creator?.name }}</div>
                    <div class="cover-actions">
                        <Button
                            class="gallery-btn"
                            :disabled="!galleryImages.length"
                            @click="openGalleryImage(0)"
                            >VIEW GALLERY · {{ galleryImages.length }}</Button
                        >
                        <Button
                            variant="secondary"
                            class="copy-link"
                            @click="onCopyLink">
                            <i class="ti ti-share"></i>
                            COPY LINK
                        </Button>
                    </div>
                </div>
            </section>
            <section class="kpi">
                <div
                    v-for="kpi in kpis"
                    :key="kpi.label"
                    class="kpi-item">
                    <span class="kpi-header">
                        {{ kpi.label }}
                    </span>
                    <span class="kpi-value">
                        {{ kpi.value }}
                    </span>
                </div>
            </section>
        </section>
        <section class="about section-container">
            <div class="personnel-notes">
                <div class="bio">
                    <span class="title">PERSONNEL NOTES</span>
                    <p>
                        {{ cat.description }}
                    </p>
                </div>
                <div
                    v-if="cat.linkedCats?.length"
                    class="linked-cats">
                    <span class="title">Linked C.A.T.S.</span>
                    <RouterLink
                        v-for="linkedCat in cat.linkedCats"
                        :key="linkedCat.id"
                        :to="{
                            name: RouteNames.Character,
                            params: { id: linkedCat.id },
                        }"
                        class="linked-cat">
                        <Thumbnail
                            v-if="linkedCat.thumbnail"
                            class="linked-cat-img"
                            :image="linkedCat.thumbnail">
                        </Thumbnail>
                        <div class="linked-cat-details">
                            <div class="details">
                                <Tag :type="linkedCat.type!"></Tag>
                                <span>{{ linkedCat.name }}</span>
                            </div>
                            <i class="ti ti-chevron-right"></i>
                        </div>
                    </RouterLink>
                </div>
            </div>
        </section>
        <section
            v-if="galleryImages.length"
            class="gallery section-container">
            <div class="image-gallery-header">
                <SectionHeader
                    title="Gallery"
                    :level="HeaderLevel.Section">
                </SectionHeader>
                <div class="image-gallery-count">
                    <span> {{ galleryImages.length }} IMAGES · CLICK TO EXPAND </span>
                </div>
            </div>
            <div class="gallery-images">
                <Thumbnail
                    v-for="(galleryImage, index) in galleryImages"
                    :key="galleryImage.path"
                    :image="galleryImage"
                    role="button"
                    tabindex="0"
                    sizes="(max-width: 600px) 100vw, 50vw"
                    class="gallery-image"
                    @click="openGalleryImage(index)"
                    @keydown.enter.space.prevent="openGalleryImage(index)">
                </Thumbnail>
            </div>
        </section>
        <section
            v-if="referenceImages.length"
            class="reference-sheets section-container">
            <div class="image-gallery-header">
                <SectionHeader
                    title="Reference Sheets"
                    :level="HeaderLevel.Section">
                </SectionHeader>
                <div class="image-gallery-count">
                    <span> {{ referenceImages.length }} IMAGES · CLICK TO EXPAND </span>
                </div>
            </div>
            <div class="reference-images">
                <Thumbnail
                    v-for="(referenceImage, index) in referenceImages"
                    :key="referenceImage.path"
                    :image="referenceImage"
                    role="button"
                    tabindex="0"
                    sizes="(max-width: 600px) 100vw, 50vw"
                    class="reference-image"
                    @click="openReferenceImage(index)"
                    @keydown.enter.space.prevent="openReferenceImage(index)">
                </Thumbnail>
            </div>
        </section>
        <section
            v-if="cat.equipment?.length"
            class="equipments section-container">
            <SectionHeader
                title="Equipment"
                :level="HeaderLevel.Section">
            </SectionHeader>
            <div class="equipment">
                <div
                    v-for="(equipment, index) in cat.equipment"
                    class="equipment-item">
                    <span class="index">{{ NumberHelper.formatTo2Number(index) }}</span>
                    <div class="equipment-contents">
                        <span class="name">{{ equipment.name }}</span>
                        <span class="description">{{ equipment.description }}</span>
                    </div>
                </div>
            </div>
        </section>
        <section
            v-if="cat.stories?.length"
            class="logs section-container">
            <SectionHeader
                title="Field Logs"
                :level="HeaderLevel.Section">
            </SectionHeader>
            <Accordion :items="storyItems">
                <template #header="{ index, item }">
                    <span class="index">LOG {{ NumberHelper.formatTo2Number(index) }}</span>
                    <span class="title">{{ item.header }}</span>
                </template>
                <template #content="{ index }">
                    <FieldLog :story="cat.stories[index]!"></FieldLog>
                </template>
            </Accordion>
        </section>
        <Lightbox
            v-model:index="lightboxIndex"
            :images="allImages"
            :title="cat.name"
            :subtitle="cat.model"
            :type="cat.type">
        </Lightbox>
    </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import FieldLog from '@/components/field-log/field-log.vue';
import Lightbox from '@/components/lightbox/lightbox.vue';
import { NumberHelper } from '@/helper/number.helper';
import { toast } from '@/helper/toast.helper';
import { AccordionItem } from '@/models/accordion-item.model';
import { Aerocat } from '@/models/aerocat.model';
import { CatType } from '@/models/cat-type.enum';
import { HeaderLevel } from '@/models/header-level.enum';
import { Landcat } from '@/models/landcat.model';
import { Option } from '@/models/option.model';
import { RouteNames } from '@/route-names';
import { useCatsStore } from '@/store';
import Accordion from '@/ui/accordion/accordion.vue';
import Button from '@/ui/button/button.vue';
import SectionHeader from '@/ui/section-header/section-header.vue';
import Tag from '@/ui/tag/tag.vue';
import Thumbnail from '@/ui/thumbnail/thumbnail.vue';

const { id } = defineProps<{
    id?: string;
}>();

const cat$ = useCatsStore();
const { catById } = storeToRefs(cat$);

const router$ = useRouter();

const cat = computed(() => (id ? catById.value(id) : undefined));

const referenceImages = computed(() => cat.value?.referenceUrls ?? []);
const galleryImages = computed(() => cat.value?.galleryUrls ?? []);
const allImages = computed(() => [...referenceImages.value, ...galleryImages.value]);

const lightboxIndex = ref<number | null>(null);

const coverImage = computed(() => cat.value?.thumbnail);
const GALLERY_LIMIT = 8;

const kpis = computed(() => {
    const kpis: Option[] = [];

    const c = cat.value;
    if (!c) {
        return kpis;
    }

    const type = cat.value?.type;
    if (type === CatType.Aerocat) {
        const aerocat = cat.value as Aerocat;

        if (aerocat.copilot) {
            kpis.push({ label: 'COPILOT', value: aerocat.copilot });
        }
    } else if (type === CatType.Landcat) {
        const landcat = cat.value as Landcat;

        if (landcat.crewmate) {
            kpis.push({ label: 'CREWMATE', value: landcat.crewmate });
        }
    }

    if (c.weight || c.redaction?.weight) {
        kpis.push({
            label: 'WEIGHT',
            value: c.weight,
            redact: c.redaction?.weight !== undefined,
        });
    }

    if (c.height || c.redaction?.height) {
        kpis.push({
            label: 'HEIGHT',
            value: c.height,
            redact: c.redaction?.height !== undefined,
        });
    }

    if (c.faction) {
        kpis.push({
            label: 'FACTION',
            value: c.faction,
        });
    }

    if (c.linkedCats) {
        // const label = c.type === CatType.Proto ? 'Assigned CAT' : 'Assigned PROTO';
        // kpis.push({
        //     label: label,
        //     value: cat.linkedCats.filter(c => c.type === CatType.Proto).map(c => c.name).join(', '),
        //     route: { name: RouteNames.Character, params: { id: cat.linkedCats[0].id }}
        // })
    }

    return kpis;
});

const storyItems = computed<AccordionItem[]>(() =>
    (cat.value?.stories ?? []).map((story) => ({
        id: story.path,
        header: story.title,
    })),
);

// The lightbox lists reference sheets first, so gallery images start after them.
function openGalleryImage(index: number) {
    lightboxIndex.value = referenceImages.value.length + index;
}

function openReferenceImage(index: number) {
    lightboxIndex.value = index;
}

async function onCopyLink() {
    try {
        await navigator.clipboard.writeText(window.location.href);
        toast.add({ id: 'copy-link', title: 'Link copied!', status: 'success' });
    } catch {
        toast.add({ id: 'copy-link', title: "Couldn't copy the link", status: 'error' });
    }
}

function onBack() {
    if (window.history.state?.back) {
        history.back();
    } else {
        router$.push({ name: RouteNames.Registry, query: { type: cat.value?.type } });
    }
}
</script>
