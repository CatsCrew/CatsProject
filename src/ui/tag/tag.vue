<style lang="scss" scoped src="./tag.scss"></style>

<template>
    <span
        class="tag"
        :class="type">
        {{ type }}
    </span>
</template>

<script setup lang="ts">
import { TagType } from '@/models/tag-type.enum';

const { type } = defineProps<{
    type: TagType;
}>();
</script>
