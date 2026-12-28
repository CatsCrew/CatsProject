<style lang="scss" scoped src="./dialog.scss"></style>

<template>
    <component
        :is="parts.Root"
        v-model:open="open">
        <component
            :is="parts.Trigger"
            as-child>
            <slot name="trigger"> </slot>
        </component>
        <component :is="parts.Portal">
            <component
                :is="parts.Overlay"
                class="dialog-overlay" />
            <component
                :is="parts.Content"
                class="dialog-content"
                :class="{ fullscreen, drawer: isDrawer }">
                <div class="dialog-header">
                    <DrawerHandle
                        v-if="isDrawer"
                        class="drawer-handle">
                    </DrawerHandle>
                    <component
                        :is="parts.Title"
                        class="dialog-title">
                        <slot name="title"></slot>
                    </component>
                    <component
                        v-if="!isDrawer"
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

const open = defineModel<boolean>('open');

const { fullscreen } = defineProps<{
    fullscreen?: boolean;
}>();

const { isMobile } = storeToRefs(useCatsStore());

const isDrawer = computed(() => isMobile.value && !fullscreen);
const parts = computed(() => (isDrawer.value ? Drawer : Dialog));
</script>
