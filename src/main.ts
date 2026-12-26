import { createPinia } from 'pinia';
import { createApp } from 'vue';
import { createWebHistory, createRouter } from 'vue-router';

import './main.scss';
import 'viewerjs/dist/viewer.css';
import { routes } from './app.routes';
import App from './app.vue';
import './extensions';

const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior(_to, _from, savedPosition) {
        if (savedPosition) {
            return savedPosition;
        }
        return { top: 0, left: 0 };
    },
});

const pinia = createPinia();

const app = createApp(App).use(router).use(pinia);

// Wait for the first navigation (including its lazy route chunk) to resolve
// before mounting. Otherwise the app shell (header/footer) paints on an
// empty page and jumps once the chunk arrives, causing large CLS on lazy
// routes such as /about or /characters/aerocats.
router.isReady().then(() => {
    app.mount('#app');
});
