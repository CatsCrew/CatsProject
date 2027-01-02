import type { Aerocat } from '@models/aerocat.model';

import { Asset } from '@/models/asset.model';
import { Attachment } from '@/models/attachment';
import type { CatType } from '@/models/cat-type.enum';
import type { Cat } from '@/models/cat.model';
import type { Creator } from '@/models/creator.model';
import type { Landcat } from '@/models/landcat.model';
import type { Language } from '@/models/language.enum';
import type { LoreDocument } from '@/models/lore-document.model';
import type { Proto } from '@/models/proto.model';

export interface CatsState {
    creators: Record<string, Creator>;
    cats: Cat[];
    aerocats: Aerocat[];
    landcats: Landcat[];
    protos: Proto[];
    speciesSheets: Record<CatType, Record<Language, Attachment[]>>;
    assets: Record<CatType, Asset[]>;
    loreDocuments: LoreDocument[];
    discordUrl?: string;
    registryPage: number;
}
