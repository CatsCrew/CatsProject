<style lang="scss" scoped src="./card.scss"></style>

<template>
    <component
        :is="tag"
        v-bind="linkProps"
        class="card">
        <div class="card-header">
            <slot name="header"></slot>
        </div>
        <div class="card-body">
            <div class="card-tags">
                <slot name="tag"></slot>
            </div>
            <div class="title">
                <slot name="title">
                    {{ title }}
                </slot>
            </div>
            <div
                v-if="subtitle"
                class="subtitle">
                {{ subtitle }}
            </div>
            <slot></slot>
        </div>
    </component>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { RouteLocationRaw, RouterLink } from 'vue-router';

const { title, subtitle, to } = defineProps<{
    title?: string;
    subtitle?: string;
    to?: RouteLocationRaw;
}>();

const tag = computed<any>(() => (to ? RouterLink : 'article'));
const linkProps = computed(() => (to ? { to } : {}));
</script>
