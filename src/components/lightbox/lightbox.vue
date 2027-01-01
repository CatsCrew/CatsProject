<style lang="scss" scoped src="./lightbox.scss"></style>

<template>
    <DialogRoot v-model:open="open">
        <DialogPortal>
            <!-- Reka only locks page scrolling while an overlay is present. -->
            <DialogOverlay class="lightbox-overlay" />
            <DialogContent
                class="lightbox"
                :class="[cat.type, { 'with-info': showInfo }]"
                @open-auto-focus="scrollToThumb"
                @keydown="onKeydown"
                @wheel.ctrl.prevent="onPinchWheel"
                @gesturestart.prevent="onGestureStart"
                @gesturechange.prevent="onGestureChange">
                <header class="toolbar">
                    <div class="heading">
                        <DialogTitle class="name">{{ cat.name }}</DialogTitle>
                        <span class="model">{{ cat.model }}</span>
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
                            <Button
                                variant="secondary"
                                :aria-pressed="showInfo"
                                @click="toggleInfo">
                                INFO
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
                                        :alt="image.caption ?? `${cat.name} image`"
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
                <div class="mobile-actions">
                    <Button
                        v-if="hasMultiple"
                        variant="secondary"
                        size="icon"
                        aria-label="Previous image"
                        @click="step(-1)">
                        <i class="ti ti-chevron-left"></i>
                    </Button>
                    <Button
                        variant="secondary"
                        class="info-btn"
                        :aria-pressed="showInfo"
                        @click="toggleInfo">
                        INFO
                    </Button>
                    <Button
                        v-if="hasMultiple"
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
                <div
                    v-if="showInfo"
                    class="sheet-backdrop"
                    @click="showInfo = false"></div>
                <Transition name="sheet">
                    <aside
                        v-if="showInfo"
                        class="info"
                        :class="{ 'sheet-dragging': sheetDragging }"
                        :style="{ '--sheet-y': `${sheetY}px` }">
                        <div
                            class="sheet-grip"
                            @pointerdown="onSheetDown"
                            @pointermove="onSheetMove"
                            @pointerup="onSheetUp"
                            @pointercancel="resetSheet">
                            <button
                                ref="sheetHandle"
                                class="sheet-handle"
                                aria-label="Hide info"
                                @click="showInfo = false"></button>
                            <span class="counter">{{ counter }}</span>
                            <h2 class="kind">{{ kind }}</h2>
                        </div>
                        <p
                            v-if="image?.caption"
                            class="caption">
                            {{ image.caption }}
                        </p>
                        <dl class="facts">
                            <template
                                v-for="fact in facts"
                                :key="fact.label">
                                <dt>{{ fact.label }}</dt>
                                <dd>{{ fact.value }}</dd>
                            </template>
                            <template v-if="cat.type">
                                <dt>Species</dt>
                                <dd><Tag :type="cat.type"></Tag></dd>
                            </template>
                        </dl>
                        <div class="shortcuts">
                            <span><kbd>←</kbd> <kbd>→</kbd></span>
                            <span>Previous, next</span>
                            <kbd>Z</kbd>
                            <span>Zoom in or fit</span>
                            <kbd>I</kbd>
                            <span>Show or hide info</span>
                            <kbd>Esc</kbd>
                            <span>Close</span>
                        </div>
                    </aside>
                </Transition>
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
import { CatImage } from '@/models/cat-image.model';
import { Cat } from '@/models/cat.model';
import Button from '@/ui/button/button.vue';
import Tag from '@/ui/tag/tag.vue';
import Thumbnail from '@/ui/thumbnail/thumbnail.vue';

const ZOOM_STEP = 0.5;
const MAX_ZOOM = 4;
const CLICK_DISTANCE = 5;
const SWIPE_DISTANCE = 50;
const SHEET_CLOSE_DISTANCE = 80;
const SHEET_FLICK_SPEED = 0.5; // px per ms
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

const { images, cat } = defineProps<{
    images: CatImage[];
    cat: Cat;
}>();

const index = defineModel<number | null>('index', { required: true });

const frame = useTemplateRef('frame');
const thumbs = useTemplateRef<HTMLElement[]>('thumbs');

const sheetHandle = useTemplateRef('sheetHandle');

const showInfo = ref(false);
const sheetY = ref(0);
const sheetDragging = ref(false);
const ratio = ref(1);
const zoom = ref(1);
const pan = ref({ x: 0, y: 0 });
const dragging = ref(false);
const direction = ref<'slide-next' | 'slide-prev'>('slide-next');
const pinching = refAutoReset(false, PINCH_IDLE_MS);
// Goes back to false once nothing has set it for MINIMAP_IDLE_MS.
const minimapVisible = refAutoReset(false, MINIMAP_IDLE_MS);

let gestureStartZoom = 1;
let sheetStart: { y: number; time: number; onHandle: boolean } | null = null;
let dragStart = { x: 0, y: 0, panX: 0, panY: 0 };

const open = computed({
    get: () => index.value !== null,
    set: (value) => {
        if (!value) {
            setZoom(1);
            showInfo.value = false;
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
const kind = computed(() =>
    cat.referenceUrls?.some((r) => r.path === image.value?.path)
        ? 'Reference sheet'
        : 'Gallery art',
);
const facts = computed(() =>
    [
        { label: 'Unit', value: cat.name },
        { label: 'Model', value: cat.model },
        { label: 'Creator', value: cat.creator?.name },
    ].filter((fact) => fact.value),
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

function toggleInfo() {
    showInfo.value = !showInfo.value;
}

function resetSheet() {
    sheetStart = null;
    sheetDragging.value = false;
    sheetY.value = 0;
}

function onSheetDown(event: PointerEvent) {
    // The handle is hidden on desktop, where the panel isn't a sheet.
    if (event.button !== 0 || !event.isPrimary || !sheetHandle.value?.offsetHeight) return;

    // Capturing keeps the drag going when the pointer leaves the grip, but it also
    // takes the click away from the handle, so onSheetUp deals with taps.
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    sheetStart = {
        y: event.clientY,
        time: event.timeStamp,
        onHandle: event.target === sheetHandle.value,
    };
}

function onSheetMove(event: PointerEvent) {
    if (!sheetStart || !event.isPrimary) return;

    const moved = event.clientY - sheetStart.y;
    if (!sheetDragging.value && Math.abs(moved) < CLICK_DISTANCE) return;

    sheetDragging.value = true;
    sheetY.value = Math.max(0, moved);
}

function onSheetUp(event: PointerEvent) {
    if (!sheetStart || !event.isPrimary) return;

    const moved = event.clientY - sheetStart.y;
    const speed = moved / Math.max(1, event.timeStamp - sheetStart.time);
    const shouldClose = sheetDragging.value
        ? moved > SHEET_CLOSE_DISTANCE || speed > SHEET_FLICK_SPEED
        : sheetStart.onHandle;

    resetSheet();
    if (shouldClose) {
        showInfo.value = false;
    }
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
        case 'i':
            toggleInfo();
            break;
    }
}
</script>
