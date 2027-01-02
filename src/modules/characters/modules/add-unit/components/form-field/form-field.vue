<style lang="scss" scoped src="./form-field.scss"></style>

<template>
    <label class="form-field">
        <span>{{ label }}</span>
        <textarea
            v-if="multiline"
            v-model="model"
            rows="4"></textarea>
        <input
            v-else
            v-model="model"
            :type="type"
            :min="type === 'number' ? 0 : undefined"
            :step="type === 'number' ? 'any' : undefined"
            :list="suggestions ? listId : undefined" />
        <datalist
            v-if="suggestions"
            :id="listId">
            <option
                v-for="suggestion in suggestions"
                :key="suggestion"
                :value="suggestion"></option>
        </datalist>
    </label>
</template>

<script setup lang="ts">
import { useId } from 'vue';

const model = defineModel<string | number>();

const { type = 'text' } = defineProps<{
    label: string;
    type?: string;
    multiline?: boolean;
    suggestions?: string[];
}>();

const listId = useId();
</script>
