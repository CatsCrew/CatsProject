import { Story as FileStory } from '@models/formats/story.model';
import hash from 'object-hash';
import Sqids from 'sqids';

import { UnitHelper } from '@/helper/unit.helper';
import { UrlHelper } from '@/helper/url.helper';
import { Aerocat } from '@/models/aerocat.model';
import { CatType } from '@/models/cat-type.enum';
import { Cat } from '@/models/cat.model';
import { Creator } from '@/models/creator.model';
import { Aerocat as FileAerocat } from '@/models/formats/aerocat.model';
import { Cat as FileCat } from '@/models/formats/cat.model';
import { Creator as FileCreator } from '@/models/formats/creator.model';
import { Landcat as FileLandcat } from '@/models/formats/landcat.model';
import { Proto as FileProto } from '@/models/formats/proto.model';
import { RedactedConfig } from '@/models/formats/redacted-config.model';
import { Landcat } from '@/models/landcat.model';
import { Proto } from '@/models/proto.model';
import { RedactionField } from '@/models/redaction-field.model';
import { RedactionStyle } from '@/models/redaction-style.enum';
import { Story } from '@/models/story.model';

const sqids = new Sqids({
    alphabet: 'bPqYthvRnlXJQWLxyo45FEgadiMcf7Vzr0UO6IAmpHwBDkGeCsT9u32KjZ8S1N',
    minLength: 10,
});

export class UiMapper {
    static index = 1;

    public static toCreators(creators: FileCreator[]): Creator[] {
        return creators.map(this.toCreator) || [];
    }

    public static toCat(cat: FileCat, creator: Creator): Cat {
        return {
            creator,
            name: cat.name,
            model: cat.model,
            faction: cat.faction,
            description: cat.description,
            weight: UnitHelper.formatWeightForLocale(cat.weight, navigator.language),
            height: UnitHelper.formatHeightForLocale(cat.height, navigator.language, false),
            equipment: cat.equipment,
            outdated: cat.outdated,
            dateAdded: cat.dateAdded,
            redaction: this.toRedactionMap(cat.redacted),
        };
    }

    public static toAerocat(aerocat: FileAerocat, creator: Creator): Aerocat {
        return {
            id: this.hashCat(aerocat),
            type: CatType.Aerocat,
            ...this.toCat(aerocat, creator),
            copilot: aerocat?.copilot,
            thumbnail: aerocat?.galleryImagePaths
                ?.slice(0, 1)
                .map((g) => UrlHelper.buildCharacterImagesPath(CatType.Aerocat, g))[0],
            referenceUrls: aerocat?.referenceSheetsPath?.map((r) =>
                UrlHelper.buildCharacterImagesPath(CatType.Aerocat, r),
            ),
            galleryUrls: aerocat?.galleryImagePaths
                ?.slice(1)
                ?.map((g) => UrlHelper.buildCharacterImagesPath(CatType.Aerocat, g)),
            stories: this.toStories(CatType.Aerocat, aerocat.stories),
        };
    }

    public static toLandcat(landcat: FileLandcat, creator: Creator): Landcat {
        return {
            id: this.hashCat(landcat),
            type: CatType.Landcat,
            ...this.toCat(landcat, creator),
            crewmate: landcat?.crewmate,
            thumbnail: landcat?.galleryImagePaths
                ?.slice(0, 1)
                .map((g) => UrlHelper.buildCharacterImagesPath(CatType.Landcat, g))[0],
            referenceUrls: landcat?.referenceSheetsPath?.map((r) =>
                UrlHelper.buildCharacterImagesPath(CatType.Landcat, r),
            ),
            galleryUrls: landcat?.galleryImagePaths
                ?.slice(1)
                ?.map((g) => UrlHelper.buildCharacterImagesPath(CatType.Landcat, g)),
            stories: this.toStories(CatType.Landcat, landcat.stories),
        };
    }

    public static toProto(proto: FileProto, creator: Creator): Proto {
        return {
            id: this.hashCat(proto),
            type: CatType.Proto,
            ...this.toCat(proto, creator),
            thumbnail: proto?.galleryImagePaths
                ?.slice(0, 1)
                .map((g) => UrlHelper.buildCharacterImagesPath(CatType.Proto, g))[0],
            referenceUrls: proto?.referenceSheetsPath?.map((r) =>
                UrlHelper.buildCharacterImagesPath(CatType.Proto, r),
            ),
            galleryUrls: proto?.galleryImagePaths
                ?.slice(1)
                ?.map((g) => UrlHelper.buildCharacterImagesPath(CatType.Proto, g)),
            stories: this.toStories(CatType.Proto, proto.stories),
        };
    }

    private static hashCat(cat: FileCat): string {
        const hashValue = hash(
            {
                name: cat.name,
                model: cat.model,
                creator: cat.creator,
            } as FileCat,
            { algorithm: 'md5' },
        );

        // Take the first 13 hexadecimal characters (52 bits) to ensure it fits
        // perfectly within JavaScript's Number.MAX_SAFE_INTEGER (53 bits).
        // 13 hex chars = 13 * 4 = 52 bits.
        const truncatedHashHex = hashValue.substring(0, 13);
        const numericId = parseInt(truncatedHashHex, 16);

        return sqids.encode([numericId]);
    }

    private static toCreator(creator: FileCreator): Creator {
        return {
            name: creator.name,
            profileUrl: UrlHelper.buildCreatorPath(creator.profileImage ?? ''),
        };
    }

    private static toStories(catType: CatType, stories?: FileStory[]): Story[] {
        return stories?.map((s) => this.toStory(catType, s)) ?? [];
    }

    private static toStory(catType: CatType, story: FileStory): Story {
        return {
            path: UrlHelper.buildStoryPath(catType, story.path),
            title: story.title,
            loaded: false,
            content: '',
        };
    }

    private static isRedactable(f: string): f is RedactionField {
        return ['weight', 'height'].includes(f);
    }

    private static toRedactionMap(
        config?: RedactedConfig,
    ): Partial<Record<RedactionField, RedactionStyle>> | undefined {
        if (!config) {
            return undefined;
        }

        const redactedMap = {} as Partial<Record<RedactionField, RedactionStyle>>;

        config.fields.forEach((f) => {
            if (this.isRedactable(f)) redactedMap[f] = config.style;
        });

        return redactedMap;
    }
}
