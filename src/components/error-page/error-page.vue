<style lang="scss" scoped src="./error-page.scss"></style>

<template>
    <div class="error-page-container">
        <div class="lost-radar-container">
            <RadarDial
                class="lost-radar"
                :sweep-angle="-30">
                <span class="lost-signal"></span>
            </RadarDial>
            <span class="lost-text">ERROR 404</span>
        </div>
        <div class="error-content">
            <SectionHeader title="Unit not found"></SectionHeader>
            <div class="error-description">
                This record doesn't exist, or it was moved or decommissioned. Check the designation,
                or return to the registry.
            </div>
            <div class="btn-group">
                <Button
                    variant="primary"
                    :to="{ name: RouteNames.Registry }">
                    RETURN TO REGISTRY
                </Button>
                <Button
                    variant="secondary"
                    :to="{ name: RouteNames.Home }">
                    HOME
                </Button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { RouteNames } from '@/app.routes';
import Button from '@/ui/button/button.vue';
import SectionHeader from '@/ui/section-header/section-header.vue';

import RadarDial from '../radar-dial/radar-dial.vue';
</script>
