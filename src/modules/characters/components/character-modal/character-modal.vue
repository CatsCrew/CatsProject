<style lang="scss" src="./character-modal.scss"></style>

<template>
    <Dialog
        class="character-modal-container"
        v-model:visible="visible"
        :draggable="false"
        dismissableMask
        modal
        closeOnEscape
        :position="position">
        <template #header>
            <span class="cat-name"> {{ cat?.name }} </span>
        </template>
        <div class="modal-content">
            <div class="cat-content">
                <GalleryCarousel :images="images"> </GalleryCarousel>
                <div class="cat-model">
                    {{ cat?.model }}
                </div>
                <span
                    v-if="cat?.description"
                    class="additional-info">
                    {{ cat?.description }}
                </span>
            </div>
        </div>
    </Dialog>
</template>

<script setup lang="ts">
import { Cat } from '@models/cat.model';
import { storeToRefs } from 'pinia';
import Dialog from 'primevue/dialog';
import { computed, onMounted, ref, watch, onUnmounted } from 'vue';

import { CatImage } from '@/models/cat-image.model.js';
import { useCatsStore } from '@/store';

import GalleryCarousel from '../../../../components/gallery-carousel/gallery-carousel.vue';

const { cat } = defineProps<{
    cat?: Cat;
}>();

const emit = defineEmits(['close']);

const cats$ = useCatsStore();
const { isMobile } = storeToRefs(cats$);

const visible = ref(true);
const images = ref<CatImage[]>([]);
const position = computed(() => (isMobile.value ? 'bottom' : undefined));

function toggleBodyLock() {
    if (visible.value) {
        document.body.classList?.add('modal-open');
    } else {
        document.body.classList?.remove('modal-open');
    }
}

watch(visible, () => {
    toggleBodyLock();
    emit('close');
});

onMounted(async () => {
    toggleBodyLock();
    let allImages = [];
    if (cat?.referenceUrls?.length) {
        allImages.push(...cat.referenceUrls);
    }

    if (cat?.galleryUrls?.length) {
        allImages.push(...cat.galleryUrls);
    }

    images.value = allImages;
});

onUnmounted(() => {
    document.body.classList?.remove('modal-open');
});
</script>
