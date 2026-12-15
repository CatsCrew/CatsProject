import { RouteLocationRaw } from 'vue-router';

import { TagType } from './tag-type.enum';

export interface SpeciesCard {
    title: string;
    kind: TagType;
    basis: string;
    description: string;
    image?: string;
    to?: RouteLocationRaw;
}
