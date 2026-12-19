<style lang="scss" scoped src="./section-header.scss"></style>

<template>
    <div class="section-header">
        <span
            class="header"
            :class="[level]">
            {{ title }}
        </span>
        <span
            v-if="subtitle"
            class="subtitle">
            {{ subtitle }}
        </span>
    </div>
</template>

<script setup lang="ts">
import { HeaderLevel } from '@/models/header-level.enum';

const {
    title,
    subtitle,
    level = HeaderLevel.Main,
} = defineProps<{
    title: string;
    subtitle?: string;
    level?: HeaderLevel;
}>();
</script>
