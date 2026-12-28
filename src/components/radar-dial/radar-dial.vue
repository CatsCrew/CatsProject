<style lang="scss" scoped src="./radar-dial.scss"></style>

<template>
    <div class="radar-dial">
        <div
            class="sweep"
            :style="{ transform: `rotate(${sweepAngle}deg)` }"></div>
        <svg
            class="lines"
            viewBox="0 0 300 300"
            aria-hidden="true">
            <circle
                class="edge"
                cx="150"
                cy="150"
                r="149.5" />
            <circle
                cx="150"
                cy="150"
                r="107" />
            <circle
                cx="150"
                cy="150"
                r="64" />
            <circle
                cx="150"
                cy="150"
                r="21" />
            <path d="M150 0V300M0 150H300" />
        </svg>
        <slot></slot>
    </div>
</template>

<script setup lang="ts">
const { sweepAngle = 0 } = defineProps<{
    sweepAngle?: number;
}>();
</script>
