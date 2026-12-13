<style lang="scss" scoped src="./section-header.scss"></style>

<template>
    <span class="section-header">{{ title }}</span>
</template>

<script setup lang="ts">
const { title } = defineProps<{
    title?: string;
}>();
</script>
