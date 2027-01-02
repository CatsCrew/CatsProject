<style lang="scss" src="./app.scss"></style>

<template>
    <Header></Header>
    <main class="main-content">
        <RouterView></RouterView>
        <div
            v-if="showNewVersionOverlay"
            class="new-version-overlay">
            <p class="new-version-text">
                A new update is available. Please refresh to get the latest version.
            </p>
            <Button @click="reloadApp">Refresh Now</Button>
        </div>
    </main>
    <Footer></Footer>
    <ToastProvider
        :toast-manager="toast"
        :duration="3000"
        :swipe-direction="isMobile ? 'down' : 'right'">
        <Toaster />
    </ToastProvider>
    <Dialog
        v-model:open="showWarningModal"
        :dismissible="false"
        class="warning-dialog"
        aria-label="Content advisory">
        <template #title>
            <div class="warning-title">Content advisory</div>
        </template>
        <div class="warning-modal-content">
            <span>
                The C.A.T.S species can involve NSFW and NSFL themes such as war machines, disaster
                relief, rubber textures, and robotics, and is classified R-18+.
            </span>
            <span>
                This site doesn't host explicit content. R-18+ content is only available on the
                C.A.T.S Discord, where age verification is required.
            </span>
            <div class="actions">
                <Button @click="acknowledgeWarning">I understand</Button>
            </div>
        </div>
    </Dialog>
</template>

<script setup lang="ts">
import { useStorage } from '@vueuse/core';
import { storeToRefs } from 'pinia';
import { ToastProvider } from 'reka-ui';
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import Footer from './components/footer/footer.vue';
import Header from './components/header/header.vue';
import { toast } from './helper/toast.helper';
import { useCatsStore } from './store';
import Button from './ui/button/button.vue';
import Dialog from './ui/dialog/dialog.vue';
import Toaster from './ui/toaster/toaster.vue';

const router$ = useRouter();

const cats$ = useCatsStore();
const { isMobile } = storeToRefs(cats$);
cats$.initialize();

const showNewVersionOverlay = ref(false);
const acceptedWarning = useStorage('accepted-warning', false);
const showWarningModal = ref(!acceptedWarning.value);

router$.onError((error) => {
    const isChunkLoadError =
        error.name === 'ChunkLoadError' ||
        (error.message &&
            (error.message.includes('Failed to fetch dynamically imported module') ||
                error.message.includes("'text/html' is not a valid JavaScript MIME type") ||
                // For Webpack:
                error.message.includes('Loading chunk failed')));

    if (isChunkLoadError) {
        showNewVersionOverlay.value = true;
    }
});

function reloadApp() {
    window.location.reload();
}

function acknowledgeWarning() {
    acceptedWarning.value = true;
    showWarningModal.value = false;
}
</script>
