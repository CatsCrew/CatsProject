<style lang="scss" scoped src="./footer.scss"></style>

<template>
    <footer class="footer">
        <div class="footer-section column">
            <div class="footer-logo">
                <router-link :to="{ name: RouteNames.Home }">
                    <img
                        class="logo-img"
                        alt="Cats Logo"
                        :src="CatsLogo"
                        width="200"
                        height="200" />
                    <span class="logo-text">PROJECT C.A.T.S</span>
                </router-link>
            </div>
            <span>Created by Dr. Presto and Dr. Karbine</span>
            <Button variant="discord">
                <i class="ti ti-brand-discord"> </i>
                JOIN THE C.A.T.S DISCORD
            </Button>
        </div>
        <div class="footer-section">
            <div class="link-container">
                <div class="link-section">
                    <span class="footer-header">QUICK ACCESS</span>
                    <div class="quick-links">
                        <router-link :to="{ name: RouteNames.Home }">Home</router-link>
                        <router-link :to="{ name: RouteNames.About }">About</router-link>
                        <router-link :to="{ name: RouteNames.SpeciesSheet }">
                            Species Sheet
                        </router-link>
                        <router-link :to="{ name: RouteNames.Lore }">Lore</router-link>
                        <router-link :to="{ name: RouteNames.FAQ }">FAQ</router-link>
                    </div>
                </div>
                <div class="link-section">
                    <span class="footer-header">REGISTRY</span>
                    <div class="quick-links">
                        <router-link
                            :to="{ name: RouteNames.Registry, query: { type: CatType.Aerocat } }">
                            AEROCATS
                        </router-link>
                        <router-link
                            :to="{ name: RouteNames.Registry, query: { type: CatType.Landcat } }">
                            LANDCATS
                        </router-link>
                        <router-link
                            :to="{ name: RouteNames.Registry, query: { type: CatType.Proto } }">
                            PROTO
                        </router-link>
                        <router-link :to="{ name: RouteNames.Assets }">Assets</router-link>
                    </div>
                </div>
            </div>
        </div>
        <div class="footer-section">
            <Panel brackets>
                <div class="system-info-container">
                    <span class="system-info-header">SYSTEM INFO</span>
                    <div class="system-info-row">
                        <div class="system-info-label">Last Updated</div>
                        <div class="system-info-value">{{ formattedDate }}</div>
                    </div>
                    <div class="system-info-row">
                        <div class="system-info-label">Version</div>
                        <div class="system-info-value">{{ version }}</div>
                    </div>
                    <div class="system-info-row">
                        <div class="system-info-label">Made By</div>
                        <div class="system-info-value">Zephyr</div>
                    </div>
                </div>
            </Panel>
        </div>
    </footer>
</template>

<script setup lang="ts">
import CatsLogo from '@assets/images/cats_logo.png';

import { CatType } from '@/models/cat-type.enum';
import Button from '@/ui/button/button.vue';
import Panel from '@/ui/panel/panel.vue';

import { RouteNames } from '../../app.routes';

const updatedDate = new Date(import.meta.env.VITE_APP_LAST_UPDATED ?? new Date('2025-09-08'));
const version = '2.0.0';

const formattedDate = new Intl.DateTimeFormat(navigator.language).format(updatedDate);
</script>
