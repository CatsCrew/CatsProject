import type { Directive } from 'vue';

import { DeferHelper } from '@/helper/defer.helper';

const observers = new WeakMap<HTMLElement, IntersectionObserver>();

export const vDefer: Directive<HTMLElement> = {
    mounted(el) {
        const observer = DeferHelper.defer(el);
        if (observer) {
            observers.set(el, observer);
        }
    },
    unmounted(el) {
        observers.get(el)?.disconnect();
    },
};
