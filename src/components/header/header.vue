<style lang="scss" scoped src="./header.scss"></style>

<template>
    <header class="app-header-container">
        <div class="header-container">
            <div class="logo-and-nav">
                <div class="logo-container">
                    <Logo />
                </div>
                <div
                    v-if="isMobile"
                    class="header-drawer-container">
                    <Dialog
                        v-model:open="visible"
                        fullscreen>
                        <template #trigger>
                            <Button
                                variant="secondary"
                                size="icon"
                                aria-label="Open navigation menu">
                                <template #start>
                                    <i class="ti ti-menu-2"></i>
                                </template>
                            </Button>
                        </template>
                        <template #title>
                            <Logo size="small" />
                        </template>
                        <nav class="nav-menu-mobile">
                            <template
                                v-for="item in menuItems"
                                :key="item.label">
                                <router-link
                                    class="menu-item"
                                    :to="item.to"
                                    @click="onDialogItemClicked">
                                    {{ item.label }}
                                    <i class="ti ti-chevron-right"></i>
                                </router-link>
                            </template>
                        </nav>
                    </Dialog>
                </div>
                <nav
                    class="nav-links-container"
                    v-else>
                    <ul class="nav">
                        <template
                            v-for="menuItem in menuItems"
                            :key="menuItem.label">
                            <li>
                                <RouterLink :to="menuItem.to!">
                                    {{ menuItem.label }}
                                </RouterLink>
                            </li>
                        </template>
                    </ul>
                </nav>
            </div>
            <div class="status-indicator">
                <div class="indicator-container">
                    <div class="status-ring"></div>
                    <div class="status-dot active"></div>
                </div>
                <span
                    id="typewriter"
                    class="status-text">
                    SYSTEMS ONLINE
                </span>
            </div>
        </div>
    </header>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import Typewriter from 'typewriter-effect/dist/core';
import { onMounted, onUnmounted, ref } from 'vue';

import { MenuItem } from '@/models/menu-item.model';
import { useCatsStore } from '@/store';
import Button from '@/ui/button/button.vue';
import Dialog from '@/ui/dialog/dialog.vue';

import { RouteNames } from '../../app.routes';
import Logo from '../logo/logo.vue';

const cat$ = useCatsStore();
const { isMobile } = storeToRefs(cat$);

const statusMessages = [
    'systems online',
    'communications array online',
    'establishing secure connection',
    'preparing for deployment',
];

const menuItems = ref<MenuItem[]>([
    {
        id: 1,
        label: 'Home',
        to: { name: RouteNames.Home },
    },
    {
        id: 2,
        label: 'Registry',
        to: { name: RouteNames.Registry },
    },
    {
        id: 3,
        label: 'About',
        to: { name: RouteNames.About },
    },
    {
        id: 4,
        label: 'Species Sheet',
        to: { name: RouteNames.SpeciesSheet },
    },
    {
        id: 5,
        label: 'Assets',
        to: { name: RouteNames.Assets },
    },
    {
        id: 6,
        label: 'Lore',
        to: { name: RouteNames.Lore },
    },
]);

const visible = ref(false);

function onDialogItemClicked() {
    visible.value = false;
}

let typewriter: InstanceType<typeof Typewriter> | null = null;

onMounted(() => {
    typewriter = new Typewriter('#typewriter', {
        strings: statusMessages,
        autoStart: true,
        loop: true,
    });
});

onUnmounted(() => {
    typewriter?.stop();
    typewriter = null;
});
</script>
