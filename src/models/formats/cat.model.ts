import { Attachment } from '../attachment';
import { Equipment } from '../equipment.model';
import { Story } from '../story.model';
import { RedactedConfig } from './redacted-config.model';

export interface Cat {
    creator?: string;
    name?: string;
    model?: string;
    description?: string;
    faction?: string;
    weight?: number;
    height?: number;
    equipment?: Equipment[];
    referenceSheetsPath?: Attachment[];
    galleryImagePaths?: Attachment[];
    outdated?: boolean;
    dateAdded?: string;
    stories?: Story[];
    redacted?: RedactedConfig;
}
