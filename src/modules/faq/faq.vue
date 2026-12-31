<style lang="scss" scoped src="./faq.scss"></style>

<template>
    <div class="faq-container">
        <SectionHeader title="Frequently Asked"></SectionHeader>
        <div class="faqs">
            <Accordion
                :items="faqItems"
                :default-value="[faqItems[0]?.id]">
                <template #header="{ item, index }">
                    <div class="faq-header">
                        <span class="question-number">
                            {{ `Q${NumberHelper.formatTo2Number(index)}` }}
                        </span>
                        <span class="header">
                            {{ item.header }}
                        </span>
                    </div>
                </template>
                <template #content> </template>
            </Accordion>
        </div>
    </div>
</template>

<script setup lang="ts">
import faqJson from '@assets/faq.json';
import { computed, useId } from 'vue';

import { NumberHelper } from '@/helper/number.helper';
import { AccordionItem } from '@/models/accordion-item.model';
import Accordion from '@/ui/accordion/accordion.vue';
import SectionHeader from '@/ui/section-header/section-header.vue';

const faqItems: AccordionItem[] = faqJson.faqs.map((faq) => ({
    id: useId(),
    header: faq.question,
    content: faq.answer,
}));

const isEmpty = computed(() => faqItems.length === 0);
</script>
