export enum PictureRole {
    Thumbnail = 'Thumbnail',
    Gallery = 'Gallery',
    ReferenceSheet = 'Reference sheet',
}

export interface Picture {
    name: string;
    role: PictureRole;
}

const IMAGE_FILE = /\.(png|jpe?g|jfif|webp|gif)$/i;
const THUMBNAIL_FILE = /^t\d*\./i;
const REFERENCE_SHEET_FILE = /^r\d*\.|ref/i;

const roles = Object.values(PictureRole);

// Only the names are read from the chosen folder. Nothing gets uploaded.
export function readFolder(files: File[]) {
    // Paths look like "folder/T.png", so anything deeper is in a subfolder
    const images = files.filter(
        (file) => IMAGE_FILE.test(file.name) && file.webkitRelativePath.split('/').length === 2,
    );

    return {
        folder: images[0]?.webkitRelativePath.split('/')[0] ?? '',
        pictures: images
            .map(({ name }) => ({ name, role: guessRole(name) }))
            .sort(
                (a, b) =>
                    roles.indexOf(a.role) - roles.indexOf(b.role) ||
                    a.name.localeCompare(b.name, undefined, { numeric: true }),
            ),
    };
}

export function nextRole(role: PictureRole) {
    return roles[(roles.indexOf(role) + 1) % roles.length];
}

function guessRole(name: string) {
    if (THUMBNAIL_FILE.test(name)) {
        return PictureRole.Thumbnail;
    }
    return REFERENCE_SHEET_FILE.test(name) ? PictureRole.ReferenceSheet : PictureRole.Gallery;
}
