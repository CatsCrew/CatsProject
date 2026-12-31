<style lang="scss" scoped src="./tag.scss"></style>

<template>
    <span
        class="tag"
        :class="type">
        {{ type }}
    </span>
</template>

<script setup lang="ts">
import { CatType } from '@/models/cat-type.enum';

const { type } = defineProps<{
    type: CatType | 'legacy';
}>();
</script>
