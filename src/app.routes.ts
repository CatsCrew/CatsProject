import { RouteRecordRaw } from 'vue-router';
import { RouteLocationNormalized } from 'vue-router';

import { useCatsStore } from '@/store';

import Home from './modules/home/home.vue';
import { RouteNames } from './route-names';

export { RouteNames };

const RoutePathNames = {
    [RouteNames.Home]: '/',
    [RouteNames.About]: '/about',
    [RouteNames.SpeciesSheet]: '/species-sheet',
    [RouteNames.Assets]: '/assets',
    [RouteNames.Registry]: '/registry',
    [RouteNames.Stats]: '/registry/stats',
    [RouteNames.AddUnit]: '/registry/add-unit',
    [RouteNames.Character]: '/character/:id',
    [RouteNames.Lore]: '/lore',
    [RouteNames.FAQ]: '/faq',
};

async function onBeforeEnterDetail(to: RouteLocationNormalized) {
    const catStore = useCatsStore();
    await catStore.initialize();
    const id = to.params.id as string;
    const cat = catStore.catById(id);

    if (!cat) {
        return { name: RouteNames.Error };
    }
}

export const routes: RouteRecordRaw[] = [
    {
        path: RoutePathNames[RouteNames.Home],
        name: RouteNames.Home,
        component: Home,
    },
    {
        path: RoutePathNames[RouteNames.About],
        name: RouteNames.About,
        component: () => import('./modules/about/about.vue'),
    },
    {
        path: RoutePathNames[RouteNames.SpeciesSheet],
        name: RouteNames.SpeciesSheet,
        component: () => import('./modules/species-sheet/species-sheet.vue'),
    },
    {
        path: RoutePathNames[RouteNames.Assets],
        name: RouteNames.Assets,
        component: () => import('./modules/assets/assets.vue'),
    },
    {
        path: RoutePathNames[RouteNames.Registry],
        name: RouteNames.Registry,
        component: () => import('./modules/characters/characters.vue'),
    },
    {
        path: RoutePathNames[RouteNames.Stats],
        name: RouteNames.Stats,
        component: () => import('./modules/characters/modules/stats/stats.vue'),
    },
    {
        path: RoutePathNames[RouteNames.AddUnit],
        name: RouteNames.AddUnit,
        component: () => import('./modules/characters/modules/add-unit/add-unit.vue'),
    },
    {
        path: RoutePathNames[RouteNames.Character],
        name: RouteNames.Character,
        component: () => import('./modules/detail/detail.vue'),
        beforeEnter: onBeforeEnterDetail,
        props: true,
    },
    {
        path: RoutePathNames[RouteNames.Lore],
        name: RouteNames.Lore,
        component: () => import('./modules/lore/lore.vue'),
    },
    {
        path: RoutePathNames[RouteNames.FAQ],
        name: RouteNames.FAQ,
        component: () => import('./modules/faq/faq.vue'),
    },
    {
        // Catch-all route for Vue 3
        path: '/:pathMatch(.*)*',
        name: RouteNames.Error,
        component: () => import('./components/error-page/error-page.vue'),
    },
];
