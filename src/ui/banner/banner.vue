<style lang="scss" scoped src="./banner.scss"></style>

<template>
    <div class="banner">
        <span class="banner-title">
            <slot name="title"></slot>
        </span>
        <span class="banner-description">
            <slot name="description"></slot>
        </span>
    </div>
</template>

<script setup lang="ts"></script>
