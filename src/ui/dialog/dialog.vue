<style lang="scss" scoped src="./dialog.scss"></style>

<template>
    <component
        :is="parts.Root"
        :open="open"
        @update:open="onOpenChange">
        <component
            :is="parts.Trigger"
            as-child>
            <slot name="trigger"> </slot>
        </component>
        <component :is="parts.Portal">
            <component
                :is="parts.Overlay"
                class="dialog-overlay"
                :class="{ blurred: !dismissible, drawer: isDrawer }" />
            <component
                :is="parts.Content"
                v-bind="$attrs"
                class="dialog-content"
                :class="{ fullscreen, drawer: isDrawer }"
                @escape-key-down="preventDismiss"
                @interact-outside="preventDismiss">
                <div class="dialog-header">
                    <DrawerHandle
                        v-if="isDrawer && dismissible"
                        class="drawer-handle">
                    </DrawerHandle>
                    <component
                        :is="parts.Title"
                        class="dialog-title">
                        <slot name="title"></slot>
                    </component>
                    <component
                        v-if="!isDrawer && dismissible"
                        :is="parts.Close"
                        as-child>
                        <Button
                            variant="secondary"
                            size="icon"
                            aria-label="close">
                            <i class="ti ti-x"></i>
                        </Button>
                    </component>
                </div>
                <slot></slot>
            </component>
        </component>
    </component>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { DrawerHandle } from 'reka-ui';
import { Drawer, Dialog } from 'reka-ui/namespaced';
import { computed } from 'vue';

import { useCatsStore } from '@/store';

import Button from '../button/button.vue';

// The root renders no element, so attributes like `class` go on the content instead.
defineOptions({ inheritAttrs: false });

const open = defineModel<boolean>('open');

const { fullscreen, dismissible = true } = defineProps<{
    fullscreen?: boolean;
    dismissible?: boolean;
}>();

const { isMobile } = storeToRefs(useCatsStore());

const isDrawer = computed(() => isMobile.value && !fullscreen);
const parts = computed(() => (isDrawer.value ? Drawer : Dialog));

// Swiping a drawer closed skips the escape/outside events, so it is cancelled here.
function onOpenChange(value: boolean, details?: { reason?: string; cancel: () => void }) {
    if (!value && !dismissible && details?.reason === 'swipe') {
        details.cancel();
        return;
    }
    open.value = value;
}

function preventDismiss(event: Event) {
    if (!dismissible) {
        event.preventDefault();
    }
}
</script>
