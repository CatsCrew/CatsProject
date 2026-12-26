<style lang="scss" scoped src="./home.scss"></style>

<template>
    <div class="homepage-container">
        <div class="hero-container">
            <div class="welcome-container">
                <div class="hero-title">Controlled Autonomic Tactical Systems</div>
                <p class="hero-description">
                    A semi-open species of machine cats built from aircraft, ground vehicles and the
                    robots that came before them. Create your own unit, or browse the archive.
                </p>
                <div class="hero-info">
                    <div class="hero-item">
                        <span class="hero-item-title">STATUS</span>
                        <span class="hero-item-value primary">SEMI-OPEN</span>
                    </div>
                    <div class="hero-item">
                        <span class="hero-item-title">CLASS</span>
                        <span class="hero-item-value rating">R-18+</span>
                    </div>
                    <div class="hero-item">
                        <span class="hero-item-title">UNITS</span>
                        <span class="hero-item-value active-units">0</span>
                    </div>
                </div>
                <div class="btn-group">
                    <Button
                        variant="primary"
                        :to="{ name: RouteNames.Registry }">
                        ENTER THE REGISTRY
                    </Button>
                    <Button
                        variant="secondary"
                        :to="{ name: RouteNames.Lore }">
                        READ THE LORE
                    </Button>
                </div>
            </div>
            <div class="hero-visual">
                <Radar></Radar>
            </div>
        </div>
        <div class="advisory-container">
            <div class="advisory-title">ADVISORY</div>
            <div class="advisory-content">
                This species can include NSFW and NSFL themes such as war machines, disaster relief,
                rubber textures and robotics, and is classified R-18+. Age verification for R18+
                content happens on the C.A.T.S Discord.
            </div>
        </div>
        <div class="species-container">
            <SectionHeader
                title="Species"
                :level="HeaderLevel.Section" />
            <div class="species-cards">
                <template
                    v-for="species in speciesCards"
                    :key="species.title">
                    <Card
                        :title="species.title"
                        :subtitle="species.basis"
                        class="species-card">
                        <template #header>
                            <img
                                class="cat-logo"
                                :src="species.image" />
                        </template>
                        <template #tag>
                            <Tag :type="species.kind" />
                        </template>
                        <div class="species-content">
                            <p class="cat-description">{{ species.description }}</p>
                            <router-link
                                class="species-link"
                                :to="species.to">
                                OPEN DATABASE
                            </router-link>
                        </div>
                    </Card>
                </template>
            </div>
        </div>
        <div class="communications-container">
            <div class="status-content">
                <SectionHeader
                    title="Status board"
                    :level="HeaderLevel.Section" />
                <div class="unit-counts">
                    <div class="unit-card">
                        <span class="unit-title">ACTIVE UNITS</span>
                        <span class="unit-count active-units">0</span>
                    </div>
                    <div class="unit-card aerocat">
                        <span class="unit-title">AEROCATS</span>
                        <span class="unit-count aerocats-units">0</span>
                    </div>
                    <div class="unit-card landcat">
                        <span class="unit-title">LANDCATS</span>
                        <span class="unit-count landcats-units">0</span>
                    </div>
                    <div class="unit-card proto">
                        <span class="unit-title">PROTOS</span>
                        <span class="unit-count protos-units">0</span>
                    </div>
                </div>
            </div>
            <Panel
                class="comms-panel"
                brackets>
                <span class="panel-title">C.A.T.S Discord</span>
                <span class="panel-text">Archive access, registry and community</span>
                <span class="panel-warning">ONLY USERS 20+ ACCEPTED</span>
                <Button
                    variant="discord"
                    :href="discordUrl">
                    <i class="ti ti-brand-discord"> </i>
                    JOIN SERVER
                </Button>
            </Panel>
        </div>
    </div>
</template>

<script setup lang="ts">
import Aerocat from '@assets/images/aerocats_logo.avif';
import Landcat from '@assets/images/landcats_logo.avif';
import Proto from '@assets/images/proto_logo.avif';
import { gsap } from 'gsap';
import { storeToRefs } from 'pinia';
import { onMounted, onUnmounted } from 'vue';

import Radar from '@/components/radar/radar.vue';
import { CatType } from '@/models/cat-type.enum';
import { HeaderLevel } from '@/models/header-level.enum';
import { SpeciesCard } from '@/models/species-card.model';
import { TagType } from '@/models/tag-type.enum';
import { RouteNames } from '@/route-names';
import { useCatsStore } from '@/store';
import Button from '@/ui/button/button.vue';
import Card from '@/ui/card/card.vue';
import Panel from '@/ui/panel/panel.vue';
import SectionHeader from '@/ui/section-header/section-header.vue';
import Tag from '@/ui/tag/tag.vue';

const cat$ = useCatsStore();
const { cats, aerocats, landcats, protos, discordUrl } = storeToRefs(cat$);

let ctx: gsap.Context | undefined;

const speciesCards: SpeciesCard[] = [
    {
        title: 'AEROCATS',
        kind: TagType.Aerocat,
        basis: 'AIRCRAFT',
        description:
            'Built on aircraft after the collapse of ISEA. Flight-type CATS were reconfigured into new forms and now fill roles from military operations to civilian aviation.',
        image: Aerocat,
        to: { name: RouteNames.Registry, query: { type: CatType.Aerocat } },
    },
    {
        title: 'LANDCATS',
        kind: TagType.Landcat,
        basis: 'GROUND VEHICLES',
        description:
            'Reconfigured from ground-type CATS after the collapse of ISEA. Inspired by wheeled and tracked vehicles, they serve across military and civilian roles.',
        image: Landcat,
        to: { name: RouteNames.Registry, query: { type: CatType.Landcat } },
    },
    {
        title: 'PROTOS',
        kind: TagType.Proto,
        basis: 'PRE-CATS ROBOTOICS',
        description:
            'Developed before the CATS and the foundation for many of their technologies. A support-robot sub-species rather than a main line.',
        image: Proto,
        to: { name: RouteNames.Registry, query: { type: CatType.Proto } },
    },
];

onMounted(async () => {
    await cat$.initialize();

    ctx = gsap.context(() => {
        gsap.to('.active-units', {
            innerText: cats.value?.length,
            duration: 2,
            ease: 'power1.out',
            snap: {
                innerText: 1,
            },
        });

        gsap.to('.aerocats-units', {
            innerText: aerocats.value?.length,
            duration: 2,
            ease: 'power1.out',
            snap: {
                innerText: 1,
            },
        });

        gsap.to('.landcats-units', {
            innerText: landcats.value?.length,
            duration: 2,
            ease: 'power1.out',
            snap: {
                innerText: 1,
            },
        });

        gsap.to('.protos-units', {
            innerText: protos.value?.length,
            duration: 2,
            ease: 'power1.out',
            snap: {
                innerText: 1,
            },
        });
    });
});

onUnmounted(() => {
    ctx?.revert();
});
</script>
