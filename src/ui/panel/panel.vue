<style lang="scss" scoped src="./panel.scss"></style>

<template>
    <div class="panel" :class="{ brackets: 'brackets' }">
        <slot></slot>
    </div>
</template>

<script setup lang="ts">

const { brackets = true } = defineProps<{
    brackets?: boolean;
}>();
</script>