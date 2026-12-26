<style lang="scss" scoped src="./search-field.scss"></style>

<template>
    <label class="search-field">
        <i
            class="ti ti-search"
            aria-hidden="true"></i>
        <input
            v-model="model"
            :placeholder="placeholder"
            type="search"
            :aria-label="placeholder" />
    </label>
</template>

<script setup lang="ts">
const model = defineModel<string>({ default: '' });

const { placeholder } = defineProps<{
    placeholder?: string;
}>();
</script>
