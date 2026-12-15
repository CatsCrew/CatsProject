<style lang="scss" scoped src="./lore.scss"></style>

<template>
    <div class="lore-container">
        <SectionHeader
            title="Lore Archive"
            subtitle="Official world documents for the CATS setting.">
        </SectionHeader>
        <div class="lore-documents">
            <Card
                v-for="(loreDocument, index) in loreDocuments"
                :key="index"
                :title="loreDocument.title"
                class="document-card">
                <template #header>
                    <i class="ti ti-file-type-pdf cover-art"></i>
                </template>
                <template #tag>
                    <span class="file-tag">{{ `FILE ${index + 1}` }}</span>
                </template>
                <p class="file-description">{{ loreDocument.description }}</p>
                <div class="available-languages">
                    <span class="read-in">READ IN</span>
                    <div class="languages">
                        <a
                            v-for="language in loreDocument.languages"
                            :key="language.culture"
                            class="language-panel"
                            :href="language.url">
                            <span class="culture"> {{ language.culture }}</span>
                            <span class="language"> {{ language.language }}</span>
                        </a>
                    </div>
                </div>
            </Card>
        </div>
    </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';

import { useCatsStore } from '@/store';
import Card from '@/ui/card/card.vue';
import SectionHeader from '@/ui/section-header/section-header.vue';

const cats$ = useCatsStore();
const { loreDocuments } = storeToRefs(cats$);
</script>
