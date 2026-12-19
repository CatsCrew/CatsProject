<style lang="scss" scoped src="./about.scss"></style>

<template>
    <div class="about-the-species-container">
        <div class="about-the-species">
            <div class="about">
                <span class="about-title"> What are CATS? </span>
                <p class="about-description">
                    A core species of the world setting: machines designed by the research
                    organization ISEA, deployed across nations as combat, rescue and service
                    units.<br /><br />
                    Within the world setting, CATS are a core species. Originally designed by a
                    research organization called ISEA, they have undergone continuous upgrades and
                    improvements, eventually being deployed across various nations as combat,
                    rescue, and service units.<br /><br />
                    Though initially created as military robots, they gradually evolved into
                    standalone AIs with independent identities, thanks to a unique fluid known as
                    PDG (Padding Goo), a substance akin to their blood. Through major events and
                    incidents within the universe, CATS have grown so prominent that they are now
                    recognized as a distinct species in their own right.
                </p>
            </div>
            <Panel
                class="glossary-panel"
                brackets>
                <span class="panel-title">GLOSSARY</span>
                <div class="glossary-content">
                    <dl>
                        <dt class="glossary-term">ISEA</dt>
                        <dd>The research organization that originally designed CATS.</dd>

                        <dt class="glossary-term">PDG</dt>
                        <dd>
                            A unique fluid, akin to blood, that let CATS develop independent
                            identities.
                        </dd>
                    </dl>
                </div>
            </Panel>
        </div>
        <div class="species-availability">
            <SectionHeader
                title="Semi-open species"
                :level="HeaderLevel.Section" />
            <div class="species-notes">
                <Panel class="specie-note">
                    <div class="status primary">
                        <i class="ti ti-check"></i>
                        <span>OPEN</span>
                    </div>
                    <span class="note-title">Character Creation</span>
                    <span class="note-description">
                        Creating CATS characters is open and free.
                    </span>
                </Panel>
                <Panel class="specie-note">
                    <div class="status primary">
                        <i class="ti ti-check"></i>
                        <span>OPEN</span>
                    </div>
                    <span class="note-title">Ownership</span>
                    <span class="note-description">
                        All basic features, including general ownership, are provided.
                    </span>
                </Panel>
                <Panel class="specie-note">
                    <div class="status warning">
                        <i class="ti ti-alert-square"></i>
                        <span>VERIFIED ONLY</span>
                    </div>
                    <span class="note-title">R-18+ content</span>
                    <span class="note-description">
                        We kindly ask that you undergo age verification for R18+ content. Please use
                        the C.A.T.S Discord for R18+ content.
                    </span>
                </Panel>
            </div>
            <div class="warning-banners">
                <Banner class="warning">
                    <template #title> R-18+ </template>
                    <template #description>
                        This species can include a wide range of NSFW and NSFL content such as war
                        machines, disaster relief, rubber textures, and robotics, so it is
                        fundamentally classified as R-18+.
                    </template>
                </Banner>
                <Banner>
                    <template #title> REGISTRY </template>
                    <template #description>
                        This website is an archive. Registration is reviewed, and only characters
                        that accurately reflect the traits of the species are approved.
                    </template>
                </Banner>
            </div>
        </div>
        <div class="about-the-creators">
            <SectionHeader
                title="Species Creators"
                :level="HeaderLevel.Section" />
            <div class="creators">
                <Panel class="creator-panel">
                    <img
                        class="creator-img"
                        :src="prestoImageUrl" />
                    <div class="creator-info">
                        <span class="creator-header">PERSONNEL FILE · SPECIES OWNER</span>
                        <span class="creator-name">Dr. Presto</span>
                        <span class="creator-discord">DISCORD · dr.presto</span>
                    </div>
                </Panel>
                <Panel class="creator-panel">
                    <img
                        class="creator-img"
                        :src="karbineImageUrl" />
                    <div class="creator-info">
                        <span class="creator-header">PERSONNEL FILE · SPECIES OWNER</span>
                        <span class="creator-name">Dr. Karbine</span>
                        <span class="creator-discord">DISCORD · karbine16</span>
                    </div>
                </Panel>
            </div>
        </div>
        <Panel
            class="discord-panel"
            brackets>
            <div class="discord-content">
                <span class="panel-title">Join the C.A.T.S Discord</span>
                <span class="panel-text">
                    A space for archive access, light community interaction and information sharing.
                    Please read the rules when you join.
                </span>
                <span class="panel-warning">ONLY USERS 20+ ACCEPTED</span>
            </div>
            <Button
                variant="discord"
                :href="discordUrl">
                <i class="ti ti-brand-discord"> </i>
                JOIN SERVER
            </Button>
        </Panel>
    </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { computed } from 'vue';

import { HeaderLevel } from '@/models/header-level.enum';
import { useCatsStore } from '@/store';
import Banner from '@/ui/banner/banner.vue';
import Button from '@/ui/button/button.vue';
import Panel from '@/ui/panel/panel.vue';
import SectionHeader from '@/ui/section-header/section-header.vue';

const cats$ = useCatsStore();

const { discordUrl, creators } = storeToRefs(cats$);

const prestoImageUrl = computed(() => creators.value['Presto']?.profileUrl);
const karbineImageUrl = computed(() => creators.value['Karbine']?.profileUrl);
</script>
