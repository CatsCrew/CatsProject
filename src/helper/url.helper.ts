import { CatImage } from '@/models/cat-image.model';
import { CatType } from '@/models/cat-type.enum';
import { CatImage as FileCatImage } from '@/models/formats/cat-image.model';

export class UrlHelper {
    static CLOUDFRONT_URL = 'https://d3f1w0zhip1fpv.cloudfront.net';

    static buildCharacterPath(type: CatType, name: string): string {
        return `${this.CLOUDFRONT_URL}/characters/${this.getCatFolderFromType(type)}/${name}`;
    }

    static buildThumbnailPath(type: CatType, name: string, width: 400 | 800): string {
        const original = this.buildCharacterPath(type, name);
        return encodeURI(original.replace(/([^/]+)\.[^./]+$/, `thumbs/$1.w${width}.avif`));
    }

    static buildCharacterImagesPath(type: CatType, catImage: FileCatImage): CatImage {
        const w400 = this.buildThumbnailPath(type, catImage.path, 400);
        const w800 = this.buildThumbnailPath(type, catImage.path, 800);

        return {
            path: this.buildCharacterPath(type, catImage.path),
            thumbnail: w400,
            thumbnailSrcSet: `${w400} 400w, ${w800} 800w`,
            caption: catImage.caption,
        };
    }

    static buildCreatorPath(name: string): string {
        return `${this.CLOUDFRONT_URL}/profiles/${name}`;
    }

    static buildAssetPath(type: CatType, name: string): string {
        return `${this.CLOUDFRONT_URL}/assets/${this.getCatFolderFromType(type)}/${name}`;
    }

    static buildSpeciesSheetPath(type: CatType, language: string, name: string): string {
        return `${this.CLOUDFRONT_URL}/species_reference_sheets/${this.getCatFolderFromType(type)}/${language}/${name}`;
    }

    static buildStoryPath(type: CatType, fileName: string): string {
        // A leading slash means the story ships with the site (public/), so it works
        // without CloudFront. Everything else is a CloudFront character path.
        if (fileName.startsWith('/')) {
            return fileName;
        }

        return `${this.buildCharacterPath(type, fileName)}`;
    }

    static getCatFolderFromType(type: CatType): string {
        switch (type) {
            case CatType.Aerocat:
                return 'aerocats';
            case CatType.Landcat:
                return 'landcats';
            case CatType.Proto:
                return 'protos';
        }
    }
}
