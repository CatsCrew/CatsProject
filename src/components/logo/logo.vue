<style lang="scss" scoped src="./logo.scss"></style>

<template>
    <router-link
        class="logo"
        :class="size"
        :to="{ name: RouteNames.Home }">
        <img
            class="logo-img"
            alt="logo image"
            :src="CatsLogo" />
        <span class="logo-text">PROJECT C.A.T.S</span>
    </router-link>
</template>

<script setup lang="ts">
import CatsLogo from '@assets/images/cats_logo.png';

import { RouteNames } from '@/route-names';

const { size } = defineProps<{
    size?: 'small' | 'large';
}>();
</script>
