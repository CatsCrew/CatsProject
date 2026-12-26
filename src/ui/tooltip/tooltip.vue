<style lang="scss" scoped src="./tooltip.scss"></style>

<template>
    <TooltipProvider :delay-duration="200">
        <TooltipRoot>
            <TooltipTrigger as-child>
                <slot></slot>
            </TooltipTrigger>
            <TooltipPortal>
                <TooltipContent
                    side="top"
                    :side-offset="8">
                    <div class="tooltip-text">
                        {{ text }}
                    </div>
                    <TooltipArrow
                        style="
                            fill: var(--panel-2);
                            stroke: var(--line-strong);
                            margin-top: -1px;
                            overflow: visible;
                        ">
                    </TooltipArrow>
                </TooltipContent>
            </TooltipPortal>
        </TooltipRoot>
    </TooltipProvider>
</template>

<script setup lang="ts">
import {
    TooltipProvider,
    TooltipRoot,
    TooltipPortal,
    TooltipContent,
    TooltipTrigger,
    TooltipArrow,
} from 'reka-ui';

const { text } = defineProps<{
    text: string;
    side?: 'top' | 'right' | 'bottom' | 'left';
}>();
</script>
