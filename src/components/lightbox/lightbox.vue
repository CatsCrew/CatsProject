<style lang="scss" scoped src="./lightbox.scss"></style>

<template>
    <DialogRoot v-model:open="open">
        <DialogPortal>
            <!-- Reka only locks page scrolling while an overlay is present. -->
            <DialogOverlay class="lightbox-overlay" />
            <DialogContent
                class="lightbox"
                :class="type"
                @open-auto-focus="scrollToThumb"
                @keydown="onKeydown"
                @wheel.ctrl.prevent="onPinchWheel"
                @gesturestart.prevent="onGestureStart"
                @gesturechange.prevent="onGestureChange">
                <header class="toolbar">
                    <div class="heading">
                        <DialogTitle class="name">{{ title }}</DialogTitle>
                        <span
                            v-if="subtitle"
                            class="model">
                            {{ subtitle }}
                        </span>
                        <span class="counter">{{ counter }}</span>
                    </div>
                    <div class="controls">
                        <div class="zoom-controls">
                            <Button
                                variant="secondary"
                                size="icon"
                                aria-label="Zoom out"
                                @click="setZoom(zoom - ZOOM_STEP)">
                                <i class="ti ti-minus"></i>
                            </Button>
                            <span class="zoom-label">{{ zoomLabel }}</span>
                            <Button
                                variant="secondary"
                                size="icon"
                                aria-label="Zoom in"
                                @click="setZoom(zoom + ZOOM_STEP)">
                                <i class="ti ti-plus"></i>
                            </Button>
                            <Button
                                variant="secondary"
                                @click="setZoom(1)">
                                FIT
                            </Button>
                        </div>
                        <DialogClose as-child>
                            <Button
                                variant="secondary"
                                size="icon"
                                aria-label="Close viewer">
                                <i class="ti ti-x"></i>
                            </Button>
                        </DialogClose>
                    </div>
                </header>
                <div class="stage">
                    <Button
                        v-if="hasMultiple"
                        variant="secondary"
                        size="icon"
                        class="nav"
                        aria-label="Previous image"
                        @click="step(-1)">
                        <i class="ti ti-chevron-left"></i>
                    </Button>
                    <div class="frame-area">
                        <div
                            ref="frame"
                            class="frame"
                            :class="{ zoomed, dragging, pinching }"
                            :style="{ '--ratio': ratio }"
                            @pointerdown="onPointerDown"
                            @pointermove="onPointerMove"
                            @pointerup="onPointerUp"
                            @pointercancel="dragging = false">
                            <div class="art">
                                <Transition :name="direction">
                                    <img
                                        v-if="image"
                                        :key="image.path"
                                        :src="image.path"
                                        :alt="image.caption ?? `${title} image`"
                                        :style="{ transform }"
                                        draggable="false"
                                        @load="onLoad" />
                                </Transition>
                            </div>
                            <div
                                v-if="image && zoomed"
                                class="minimap"
                                :class="{ visible: minimapVisible }">
                                <Thumbnail
                                    :image="image"
                                    sizes="96px"
                                    alt=""
                                    draggable="false">
                                </Thumbnail>
                                <span
                                    class="minimap-view"
                                    :style="minimapStyle"></span>
                            </div>
                        </div>
                    </div>
                    <Button
                        v-if="hasMultiple"
                        variant="secondary"
                        size="icon"
                        class="nav"
                        aria-label="Next image"
                        @click="step(1)">
                        <i class="ti ti-chevron-right"></i>
                    </Button>
                </div>
                <p
                    class="caption"
                    aria-live="polite">
                    {{ image?.caption }}
                </p>
                <div
                    v-if="hasMultiple"
                    class="mobile-actions">
                    <Button
                        variant="secondary"
                        size="icon"
                        aria-label="Previous image"
                        @click="step(-1)">
                        <i class="ti ti-chevron-left"></i>
                    </Button>
                    <Button
                        variant="secondary"
                        size="icon"
                        aria-label="Next image"
                        @click="step(1)">
                        <i class="ti ti-chevron-right"></i>
                    </Button>
                </div>
                <footer
                    v-if="hasMultiple"
                    class="thumbs">
                    <button
                        v-for="(thumb, i) in images"
                        :key="thumb.path"
                        ref="thumbs"
                        class="thumb"
                        :aria-label="`Show image ${i + 1}`"
                        :aria-current="i === index"
                        @click="goTo(i)">
                        <Thumbnail
                            class="thumb-img"
                            :image="thumb"
                            sizes="60px"
                            alt=""
                            loading="eager"
                            @load="scrollToThumb">
                        </Thumbnail>
                    </button>
                </footer>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>

<script setup lang="ts">
import { refAutoReset } from '@vueuse/core';
import {
    DialogClose,
    DialogContent,
    DialogOverlay,
    DialogPortal,
    DialogRoot,
    DialogTitle,
} from 'reka-ui';
import { computed, nextTick, ref, useTemplateRef } from 'vue';

import { NumberHelper } from '@/helper/number.helper';
import { Attachment } from '@/models/attachment';
import { CatType } from '@/models/cat-type.enum';
import Button from '@/ui/button/button.vue';
import Thumbnail from '@/ui/thumbnail/thumbnail.vue';

const ZOOM_STEP = 0.5;
const MAX_ZOOM = 4;
const CLICK_DISTANCE = 5;
const SWIPE_DISTANCE = 50;
const MINIMAP_IDLE_MS = 1500;
const PINCH_IDLE_MS = 150;
const PINCH_SPEED = 0.01;
const MAX_PINCH_DELTA = 25;

// Safari only, so it isn't in TypeScript's DOM types.
interface GestureEvent extends UIEvent {
    scale: number;
    clientX: number;
    clientY: number;
}

const { images, title, subtitle, type } = defineProps<{
    images: Attachment[];
    title?: string;
    subtitle?: string;
    type?: CatType;
}>();

const index = defineModel<number | null>('index', { required: true });

const frame = useTemplateRef('frame');
const thumbs = useTemplateRef<HTMLElement[]>('thumbs');

const ratio = ref(1);
const zoom = ref(1);
const pan = ref({ x: 0, y: 0 });
const dragging = ref(false);
const direction = ref<'slide-next' | 'slide-prev'>('slide-next');
const pinching = refAutoReset(false, PINCH_IDLE_MS);
// Goes back to false once nothing has set it for MINIMAP_IDLE_MS.
const minimapVisible = refAutoReset(false, MINIMAP_IDLE_MS);

let gestureStartZoom = 1;
let dragStart = { x: 0, y: 0, panX: 0, panY: 0 };

const open = computed({
    get: () => index.value !== null,
    set: (value) => {
        if (!value) {
            setZoom(1);
            index.value = null;
        }
    },
});

const image = computed(() => (index.value === null ? undefined : images[index.value]));
const hasMultiple = computed(() => images.length > 1);
const zoomed = computed(() => zoom.value > 1);
const zoomLabel = computed(() => (zoomed.value ? `${Math.round(zoom.value * 100)}%` : 'FIT'));
const counter = computed(
    () =>
        `IMG ${NumberHelper.formatTo2Number(index.value ?? 0)} / ${String(images.length).padStart(2, '0')}`,
);

const transform = computed(
    () => `translate(${pan.value.x}px, ${pan.value.y}px) scale(${zoom.value})`,
);

const minimapStyle = computed(() => {
    const size = 100 / zoom.value;
    const offset = (moved: number, length = 1) => `${50 - size / 2 - (moved / length) * size}%`;

    return {
        width: `${size}%`,
        height: `${size}%`,
        left: offset(pan.value.x, frame.value?.clientWidth),
        top: offset(pan.value.y, frame.value?.clientHeight),
    };
});

// Expects i before wrapping, so last to first still counts as going forward.
function goTo(i: number) {
    direction.value = i >= (index.value ?? 0) ? 'slide-next' : 'slide-prev';
    setZoom(1);
    index.value = (i + images.length) % images.length;
    scrollToThumb();
}

function step(by: number) {
    if (hasMultiple.value) {
        goTo((index.value ?? 0) + by);
    }
}

// Waits a tick so a new index, or a preview's loaded width, has been applied.
async function scrollToThumb() {
    await nextTick();
    thumbs.value?.[index.value ?? 0]?.scrollIntoView({ block: 'nearest', inline: 'center' });
}

function toggleZoom() {
    setZoom(zoomed.value ? 1 : 2);
}

// Origin is the point that stays still while zooming, measured from the frame's centre.
function setZoom(value: number, origin = { x: 0, y: 0 }) {
    const newZoom = Math.min(MAX_ZOOM, Math.max(1, value));
    const change = newZoom / zoom.value;

    zoom.value = newZoom;
    setPan(
        origin.x - (origin.x - pan.value.x) * change,
        origin.y - (origin.y - pan.value.y) * change,
    );
}

function pinchTo(value: number, event: { clientX: number; clientY: number }) {
    const rect = frame.value?.getBoundingClientRect();
    if (!rect) return;

    pinching.value = true;
    setZoom(value, {
        x: event.clientX - rect.left - rect.width / 2,
        y: event.clientY - rect.top - rect.height / 2,
    });
}

// Keeps the image covering its frame, so it can't be dragged out of view.
function setPan(x: number, y: number) {
    const maxX = ((frame.value?.clientWidth ?? 0) * (zoom.value - 1)) / 2;
    const maxY = ((frame.value?.clientHeight ?? 0) * (zoom.value - 1)) / 2;

    pan.value = {
        x: Math.min(maxX, Math.max(-maxX, x)),
        y: Math.min(maxY, Math.max(-maxY, y)),
    };
    minimapVisible.value = true;
}

function onLoad(event: Event) {
    const { naturalWidth, naturalHeight } = event.target as HTMLImageElement;
    ratio.value = naturalWidth / naturalHeight;
    preload((index.value ?? 0) + 1);
    preload((index.value ?? 0) - 1);
}

function preload(i: number) {
    const neighbour = images[(i + images.length) % images.length];
    if (neighbour) {
        new Image().src = neighbour.path;
    }
}

function onPointerDown(event: PointerEvent) {
    if (event.button !== 0 || !event.isPrimary) return;

    frame.value?.setPointerCapture(event.pointerId);
    dragStart = { x: event.clientX, y: event.clientY, panX: pan.value.x, panY: pan.value.y };
    dragging.value = true;
}

function onPointerMove(event: PointerEvent) {
    if (!dragging.value || !event.isPrimary) return;

    setPan(
        dragStart.panX + event.clientX - dragStart.x,
        dragStart.panY + event.clientY - dragStart.y,
    );
}

function onPointerUp(event: PointerEvent) {
    if (!dragging.value || !event.isPrimary) return;

    dragging.value = false;
    const movedX = event.clientX - dragStart.x;
    const movedY = event.clientY - dragStart.y;

    if (Math.hypot(movedX, movedY) < CLICK_DISTANCE) {
        toggleZoom();
    } else if (!zoomed.value && Math.abs(movedX) > SWIPE_DISTANCE) {
        step(movedX < 0 ? 1 : -1);
    }
}

// Chrome and Firefox report a trackpad pinch as a wheel event with ctrl held.
function onPinchWheel(event: WheelEvent) {
    const delta = Math.min(MAX_PINCH_DELTA, Math.max(-MAX_PINCH_DELTA, event.deltaY));
    pinchTo(zoom.value * Math.exp(-delta * PINCH_SPEED), event);
}

// Safari has its own gesture events instead.
function onGestureStart() {
    dragging.value = false;
    gestureStartZoom = zoom.value;
}

function onGestureChange(event: GestureEvent) {
    pinchTo(gestureStartZoom * event.scale, event);
}

function onKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    switch (event.key.toLowerCase()) {
        case 'arrowleft':
            event.preventDefault();
            step(-1);
            break;
        case 'arrowright':
            event.preventDefault();
            step(1);
            break;
        case 'z':
            toggleZoom();
            break;
    }
}
</script>
