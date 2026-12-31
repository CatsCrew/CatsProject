<style lang="scss" src="./toaster.scss"></style>

<template>
    <ToastRoot
        v-for="item in toasts"
        :key="item.id"
        :toast="item"
        class="toast">
        <div class="toast-body">
            <ToastTitle class="toast-title" />
            <ToastDescription class="toast-description" />
        </div>
        <ToastClose
            class="toast-close"
            aria-label="Close">
            <i class="ti ti-x"></i>
        </ToastClose>
    </ToastRoot>
    <ToastViewport class="toast-viewport" />
</template>

<script setup lang="ts">
import {
    ToastAction,
    ToastClose,
    ToastDescription,
    ToastRoot,
    ToastTitle,
    ToastViewport,
    useToastManager,
} from 'reka-ui';

const { toasts } = useToastManager();
</script>
