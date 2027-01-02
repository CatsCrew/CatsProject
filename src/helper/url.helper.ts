import { Attachment } from '@/models/attachment';
import { CatType } from '@/models/cat-type.enum';
import { Attachment as FileAttachment } from '@/models/formats/cat-image.model';

export class UrlHelper {
    static CLOUDFRONT_URL = 'https://d3f1w0zhip1fpv.cloudfront.net';

    static buildCharacterPath(type: CatType, name: string): string {
        return `${this.CLOUDFRONT_URL}/characters/${this.getCatFolderFromType(type)}/${name}`;
    }

    static toThumbnailUrl(url: string, width: 400 | 800): string {
        return encodeURI(url.replace(/([^/]+)\.[^./]+$/, `thumbs/$1.w${width}.avif`));
    }

    static toAttachment(url: string, caption?: string): Attachment {
        const w400 = this.toThumbnailUrl(url, 400);
        const w800 = this.toThumbnailUrl(url, 800);
        return {
            path: url,
            thumbnail: w400,
            thumbnailSrcSet: `${w400} 400w, ${w800} 800w`,
            caption,
        };
    }

    static buildCharacterImagesPath(type: CatType, attachment: FileAttachment): Attachment {
        return this.toAttachment(
            this.buildCharacterPath(type, attachment.path),
            attachment.caption,
        );
    }

    static buildCreatorPath(name: string): string {
        return `${this.CLOUDFRONT_URL}/profiles/${name}`;
    }

    static buildAssetPath(type: CatType, name: string): string {
        return `${this.CLOUDFRONT_URL}/assets/${this.getCatFolderFromType(type)}/${name}`;
    }

    static buildSpeciesSheet(type: CatType, language: string, name: string): Attachment {
        return this.toAttachment(
            `${this.CLOUDFRONT_URL}/species_reference_sheets/${this.getCatFolderFromType(type)}/${language}/${name}`,
        );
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
