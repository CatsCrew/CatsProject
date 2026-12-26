<style lang="scss" scoped src="./search-field.scss"></style>

<template>
    <label class="search-field">
        <i
            class="ti ti-search"
            aria-hidden="true"></i>
        <input
            ref="input"
            v-model="model"
            :placeholder="placeholder"
            type="search"
            :aria-label="placeholder" />
        <button
            v-if="model"
            class="clear-btn"
            @click="clear">
            <i
                class="ti ti-x"
                aria-hidden="true"></i>
        </button>
    </label>
</template>

<script setup lang="ts">
import { useTemplateRef } from 'vue';

const model = defineModel<string>({ default: '' });

const { placeholder } = defineProps<{
    placeholder?: string;
}>();

const input = useTemplateRef('input');

function clear() {
    model.value = '';
    input.value?.focus();
}
</script>
