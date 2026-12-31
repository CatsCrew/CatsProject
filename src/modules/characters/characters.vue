<style lang="scss" scoped src="./characters.scss"></style>

<template>
    <div class="characters-container">
        <SectionHeader title="Registry"></SectionHeader>
        <div class="characters-search">
            <SearchField
                v-model="registrySearchTerm"
                placeholder="Search designation or name"></SearchField>
            <div class="filter-group">
                <Button
                    v-for="speciesFilter in speciesFilters"
                    :variant="speciesFilter.type === type ? 'primary' : 'secondary'"
                    @click="updateFilters({ type: speciesFilter.type })">
                    {{ speciesFilter.label }}
                </Button>
            </div>
        </div>
        <div
            class="characters"
            :class="{ empty: searchResultsEmpty }">
            <Card
                v-for="filteredCat in pagedCats"
                :key="filteredCat.cat.id"
                :to="{ name: RouteNames.Character, params: { id: filteredCat.cat.id } }"
                class="cat-card"
                :class="filteredCat.cat.type"
                v-defer>
                <template #header>
                    <div class="character-header-container">
                        <div class="character-header">
                            <div class="type-classification">
                                <div class="box"></div>
                                {{ filteredCat.cat.type }}
                            </div>
                            <Tooltip
                                v-if="filteredCat.cat.outdated"
                                :text="LEGACY_TEXT">
                                <span class="legacy">LEGACY</span>
                            </Tooltip>
                        </div>
                        <div class="image-container">
                            <Thumbnail
                                v-if="filteredCat.cat.thumbnail"
                                class="cat-card-img"
                                alt="cat profile image"
                                :image="filteredCat.cat.thumbnail">
                            </Thumbnail>
                        </div>
                    </div>
                </template>
                <template #tag>
                    <div class="desgination">
                        {{ filteredCat.cat.model }}
                    </div>
                </template>
                <template #title>
                    <div class="name">
                        {{ filteredCat.cat.name }}
                    </div>
                </template>
                <div
                    v-if="filteredCat.matchType"
                    class="match-type">
                    {{ filteredCat.matchType }} match
                </div>
                <div
                    v-if="filteredCat.cat?.creator"
                    class="footer">
                    <div class="creator">
                        <img
                            v-if="filteredCat.cat?.creator?.profileUrl"
                            class="creator-img"
                            alt="creator profile image"
                            data-loading="true"
                            :data-src="filteredCat.cat?.creator?.profileUrl"
                            @load="onImageLoad" />
                        <span class="creator-name">
                            {{ filteredCat.cat?.creator?.name }}
                        </span>
                    </div>
                    <router-link
                        class="unit-file"
                        :to="{
                            name: RouteNames.Character,
                            params: { id: filteredCat.cat.id },
                        }">
                        UNIT FILE <i class="ti ti-arrow-narrow-right"></i>
                    </router-link>
                </div>
            </Card>
        </div>
        <EmptyState
            v-if="searchResultsEmpty"
            :image="ProtoWhat"
            title="No Results Found!">
        </EmptyState>
    </div>
</template>

<script setup lang="ts">
import AerocatPlaceholder from '@assets/images/aerocat_placeholder.png';
import LandcatPlaceholder from '@assets/images/landcat_placeholder.png';
import ProtoWhat from '@assets/images/proto-what.png';
import ProtoPlaceholder from '@assets/images/proto_placeholder.png';
import { storeToRefs } from 'pinia';
import { computed, defineAsyncComponent, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { vDefer } from '@/directives/defer.directive';
import { CatType } from '@/models/cat-type.enum';
import { Cat } from '@/models/cat.model';
import { FilteredCat } from '@/models/filtered-cat.model';
import { MatchType } from '@/models/match-type.enum';
import { RouteNames } from '@/route-names';
import { useCatsStore } from '@/store';
import Button from '@/ui/button/button.vue';
import Card from '@/ui/card/card.vue';
import SearchField from '@/ui/search-field/search-field.vue';
import SectionHeader from '@/ui/section-header/section-header.vue';
import Thumbnail from '@/ui/thumbnail/thumbnail.vue';
import Tooltip from '@/ui/tooltip/tooltip.vue';

const EmptyState = defineAsyncComponent(() => import('@/components/empty-state/empty-state.vue'));

const router$ = useRouter();
const route$ = useRoute();

const cats$ = useCatsStore();
const { cats, registryPage } = storeToRefs(cats$);

const PAGE_SIZE = 24;
const LEGACY_TEXT =
    'Registered under an earlier version of our standards. This unit is still an official part of the registry.';

const speciesFilters = [
    { type: undefined, label: 'ALL' },
    { type: CatType.Aerocat, label: 'AEROCATS', placeholder: AerocatPlaceholder },
    { type: CatType.Landcat, label: 'LANDCATS', placeholder: LandcatPlaceholder },
    { type: CatType.Proto, label: 'PROTOS', placeholder: ProtoPlaceholder },
];

const type = computed(
    () =>
        Object.values(CatType).find((catType) => catType === route$.query.type) ?? CatType.Aerocat,
);

const sourceCats = computed<Cat[]>(() =>
    type.value ? cats.value.filter((c) => c.type === type.value) : cats.value,
);

const filteredCats = computed<FilteredCat[]>(() => {
    let pool = sourceCats.value;

    if (!registrySearchTerm.value) {
        return pool.map((cat) => ({ cat }));
    }

    const term = registrySearchTerm.value.toLowerCase().trim();

    return pool
        .map((cat) => {
            let matchType = MatchType.Unknown;
            if (cat?.name?.toLowerCase()?.includes(term)) {
                matchType = MatchType.Name;
            } else if (cat?.model?.toLowerCase()?.includes(term)) {
                matchType = MatchType.Model;
            } else if (cat?.creator?.name?.toLowerCase()?.includes(term)) {
                matchType = MatchType.Creator;
            } else if (cat?.faction?.toLowerCase()?.includes(term)) {
                matchType = MatchType.Faction;
            }

            return { cat, matchType };
        })
        .filter((filtered) => filtered.matchType != MatchType.Unknown);
});

const registrySearchTerm = computed({
    get: () => route$.query.q?.toString() ?? '',
    set: (q) => updateFilters({ q: q || undefined }),
});

const pagedCats = computed(() => filteredCats.value.slice(0, registryPage.value * PAGE_SIZE));
const searchResultsEmpty = computed(
    () => filteredCats.value.length === 0 && !!registrySearchTerm.value,
);
const showPlaceholder = computed(
    () => !registrySearchTerm.value && pagedCats.value.length === filteredCats.value.length,
);

function onScroll() {
    const { scrollHeight, scrollTop, clientHeight } = document.documentElement;
    const maxPage = Math.max(1, Math.ceil(filteredCats.value.length / PAGE_SIZE));

    if (scrollTop + clientHeight >= scrollHeight - 200 && registryPage?.value < maxPage) {
        registryPage.value++;
    }
}

function updateFilters(filters: { type?: CatType; q?: string }) {
    const { type, q } = { ...route$.query, ...filters };
    router$.replace({ query: { type, q } });
}

function onImageLoad(event: Event) {
    (event.target as HTMLImageElement).dataset.loading = 'false';
}

watch([registrySearchTerm, type], () => {
    registryPage.value = 1;
});

onMounted(() => {
    window.addEventListener('scroll', onScroll);
});

onUnmounted(() => {
    window.removeEventListener('scroll', onScroll);
});
</script>
