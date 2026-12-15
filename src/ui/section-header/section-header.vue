<style lang="scss" scoped src="./section-header.scss"></style>

<template>
    <div class="section-header">
        <span class="header">{{ title }}</span>
        <span
            v-if="subtitle"
            class="subtitle">
            {{ subtitle }}
        </span>
    </div>
</template>

<script setup lang="ts">
const { title } = defineProps<{
    title: string;
    subtitle?: string;
}>();
</script>
