<style lang="scss" scoped src="./button.scss"></style>

<template>
    <component
        :is="tag"
        v-bind="linkProps"
        class="btn-component"
        :class="[variant, size]"
        :disabled="disabled">
        <slot name="start"></slot>
        <slot></slot>
        <slot name="end"></slot>
    </component>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { RouteLocationRaw, RouterLink } from 'vue-router';

const {
    variant = 'primary',
    size,
    disabled,
    to,
    href,
} = defineProps<{
    variant?: string;
    size?: string;
    disabled?: boolean;
    to?: RouteLocationRaw;
    href?: string;
}>();

const tag = computed(() => (to ? RouterLink : href ? 'a' : 'button'));

const linkProps = computed(() => {
    if (to) {
        return disabled ? {} : { to };
    }
    if (href) {
        return disabled ? {} : { href, target: '_blank', rel: 'noopener noreferrer' };
    }
    return { disabled };
});
</script>
