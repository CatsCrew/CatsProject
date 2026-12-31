<style lang="scss" scoped src="./thumbnail.scss"></style>

<template>
    <img
        loading="lazy"
        :alt="alt"
        :sizes="sizes"
        :srcset="srcSet"
        :src="src"
        :data-loading="isLoading"
        @load="onLoad"
        @error="onError"
        :style="{ '--ratio': ratio }" />
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import { CatImage } from '@/models/cat-image.model';

const {
    image,
    alt = 'cat image',
    sizes = '(max-width: 600px) 240px, 400px',
} = defineProps<{
    image: CatImage;
    alt?: string;
    sizes?: string;
}>();

const isLoading = ref(true);
const failed = ref(false);

const ratio = ref<number>();

const src = computed(() => {
    if (failed.value) {
        return image.path;
    }

    return image.thumbnail ?? image.path;
});

const srcSet = computed(() => {
    if (failed.value) {
        return undefined;
    }

    return image.thumbnailSrcSet;
});

function onLoad(event: Event) {
    const { naturalWidth, naturalHeight } = event.target as HTMLImageElement;
    ratio.value = naturalWidth / naturalHeight;
    isLoading.value = false;
}

function onError() {
    failed.value = true;
    console.log('error');
}
</script>
