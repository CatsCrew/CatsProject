<style lang="scss" scoped src="./field-log.scss"></style>

<template>
    <div class="story">
        <span
            v-if="failed"
            class="status">
            Couldn't load the log. Close it and try opening again to retry.
        </span>
        <span
            v-else-if="!story.loaded"
            class="status"
            >Loading log...
        </span>
        <FormattedText
            v-else
            :content="story.content"></FormattedText>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { Story } from '@/models/story.model';

import FormattedText from '../formatted-text/formatted-text.vue';

const { story } = defineProps<{
    story: Story;
}>();

const failed = ref(false);

async function loadStory() {
    if (story.loaded) {
        return;
    }

    try {
        const response = await fetch(story.path);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }

        story.content = await response.text();
        story.loaded = true;
    } catch (error) {
        failed.value = true;
    }
}

loadStory();
</script>
