<style lang="scss" scoped src="./accordion.scss"></style>

<template>
    <AccordionRoot
        class="accordion-root"
        type="multiple"
        :default-value="defaultValue">
        <template
            v-for="(item, index) in items"
            :key="item.id">
            <AccordionItem
                class="accordion-item"
                :value="item.id">
                <AccordionHeader>
                    <AccordionTrigger class="accordion-trigger">
                        <div class="accordion-header">
                            <slot
                                name="header"
                                :item="item"
                                :index="index">
                                <span class="header">
                                    {{ item.header }}
                                </span>
                            </slot>
                        </div>
                        <i class="ti ti-plus icon-closed"></i>
                        <i class="ti ti-minus icon-open"></i>
                    </AccordionTrigger>
                </AccordionHeader>
                <AccordionContent class="accordion-content">
                    <slot
                        name="content"
                        :item="item"
                        :index="index">
                        <div class="content">
                            {{ item.content }}
                        </div>
                    </slot>
                </AccordionContent>
            </AccordionItem>
        </template>
    </AccordionRoot>
</template>

<script setup lang="ts">
import {
    AccordionContent,
    AccordionHeader,
    AccordionItem,
    AccordionRoot,
    AccordionTrigger,
} from 'reka-ui';

import { AccordionItem as UIAccordionItem } from '@/models/accordion-item.model';

const { items } = defineProps<{
    items: UIAccordionItem[];
    defaultValue?: string[];
}>();
</script>
