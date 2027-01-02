<style lang="scss" scoped src="./add-unit.scss"></style>

<template>
    <div class="add-unit-container">
        <div class="page-header">
            <SectionHeader title="Add a unit" />
            <Button
                variant="secondary"
                :to="{ name: RouteNames.Stats }">
                <i class="ti ti-arrow-left"></i>
                Back to data archive
            </Button>
        </div>

        <div class="columns">
            <div class="form">
                <Panel class="form-section">
                    <h2 class="title">Unit</h2>
                    <div
                        class="species"
                        role="group"
                        aria-label="Species">
                        <Button
                            v-for="option in speciesOptions"
                            :key="option.type"
                            :class="option.type"
                            :variant="option.type === species.type ? 'primary' : 'secondary'"
                            :aria-pressed="option.type === species.type"
                            @click="species = option">
                            {{ option.label }}
                        </Button>
                    </div>
                    <div class="fields">
                        <FormField
                            v-model="form.creator"
                            label="Creator"
                            :suggestions="creatorNames" />
                        <FormField
                            v-model="form.name"
                            label="Unit name" />
                        <FormField
                            v-model="form.model"
                            label="Model"
                            :suggestions="modelNames" />
                        <FormField
                            v-model="form.dateAdded"
                            label="Date added"
                            type="date" />
                    </div>
                </Panel>

                <Panel class="form-section">
                    <div class="title-row">
                        <h2 class="title">Details</h2>
                        <span class="hint">Optional</span>
                    </div>
                    <div class="fields">
                        <FormField
                            v-if="species.crewLabel"
                            v-model="form.crew"
                            :label="species.crewLabel" />
                        <FormField
                            v-model="form.faction"
                            :class="{ 'full-row': !species.crewLabel }"
                            label="Faction"
                            :suggestions="factionNames" />
                        <FormField
                            v-model="form.weight"
                            label="Weight (kg)"
                            type="number" />
                        <FormField
                            v-model="form.height"
                            label="Height (m)"
                            type="number" />
                    </div>
                    <FormField
                        v-model="form.description"
                        label="Description"
                        multiline />
                    <div
                        v-for="(item, index) in form.equipment"
                        :key="index"
                        class="equipment">
                        <FormField
                            v-model="item.name"
                            label="Equipment" />
                        <FormField
                            v-model="item.description"
                            label="What it does" />
                        <Button
                            variant="secondary"
                            size="icon"
                            aria-label="Remove equipment"
                            @click="form.equipment.splice(index, 1)">
                            <i class="ti ti-x"></i>
                        </Button>
                    </div>
                    <Button
                        class="add-equipment"
                        variant="secondary"
                        @click="form.equipment.push({ name: '', description: '' })">
                        <i class="ti ti-plus"></i>
                        Add equipment
                    </Button>
                </Panel>

                <Panel class="form-section">
                    <h2 class="title">Pictures</h2>
                    <div class="folder">
                        <FormField
                            v-model="form.folder"
                            label="Folder name" />
                        <Button
                            variant="secondary"
                            @click="folderInput?.click()">
                            <i class="ti ti-folder"></i>
                            Choose folder
                        </Button>
                        <input
                            ref="folderInput"
                            type="file"
                            hidden
                            multiple
                            webkitdirectory
                            @change="onFolderChosen" />
                    </div>
                    <ul
                        v-if="form.pictures.length"
                        class="pictures">
                        <li
                            v-for="picture in form.pictures"
                            :key="picture.name"
                            class="picture">
                            <span class="file-name">{{ picture.name }}</span>
                            <button
                                class="role"
                                :aria-label="`${picture.name}: ${picture.role}. Click to change`"
                                @click="picture.role = nextRole(picture.role)">
                                {{ picture.role }}
                            </button>
                        </li>
                    </ul>
                    <p class="note">
                        T becomes the thumbnail, and R1, R2 and so on become reference sheets.
                        Everything else goes in the gallery. Click a label to change it.
                    </p>
                </Panel>
            </div>

            <Panel class="form-section output">
                <div class="title-row">
                    <h2 class="title">Ready to paste</h2>
                    <span class="hint">{{ species.file }}</span>
                </div>
                <ul class="checks">
                    <li
                        v-for="check in checks"
                        :key="check.text"
                        class="check"
                        :class="{ passed: check.passed }">
                        <i :class="['ti', check.passed ? 'ti-check' : 'ti-alert-triangle']"></i>
                        {{ check.text }}
                    </li>
                </ul>
                <pre class="json">{{ json }}</pre>
                <Button
                    :disabled="!isReady"
                    @click="copyJson">
                    <i class="ti ti-copy"></i>
                    {{ copyLabel }}
                </Button>
            </Panel>
        </div>
    </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { computed, reactive, ref, useTemplateRef } from 'vue';

import { nextRole, PictureRole, readFolder, type Picture } from '@/helper/pictures.helper';
import { CatType } from '@/models/cat-type.enum';
import type { Equipment } from '@/models/equipment.model';
import type { Aerocat } from '@/models/formats/aerocat.model';
import type { Landcat } from '@/models/formats/landcat.model';
import { RouteNames } from '@/route-names';
import { useCatsStore } from '@/store';
import Button from '@/ui/button/button.vue';
import Panel from '@/ui/panel/panel.vue';
import SectionHeader from '@/ui/section-header/section-header.vue';

import FormField from './components/form-field/form-field.vue';

interface Check {
    passed: boolean;
    isWarning?: boolean;
    text: string;
}

const speciesOptions = [
    { type: CatType.Aerocat, label: 'Aerocat', file: 'aerocats.json', crewLabel: 'Copilot' },
    { type: CatType.Landcat, label: 'Landcat', file: 'landcats.json', crewLabel: 'Crewmate' },
    { type: CatType.Proto, label: 'Proto', file: 'protos.json' },
];

const { cats, creators } = storeToRefs(useCatsStore());

const folderInput = useTemplateRef('folderInput');

const species = ref(speciesOptions[0]);
const form = reactive({
    creator: '',
    name: '',
    model: '',
    dateAdded: today(),
    crew: '',
    faction: '',
    weight: '' as number | '',
    height: '' as number | '',
    description: '',
    equipment: [] as Equipment[],
    folder: '',
    pictures: [] as Picture[],
});

const copiedJson = ref('');
const copyFailed = ref(false);

const creatorNames = computed(() => uniqueNames(Object.keys(creators.value)));
const factionNames = computed(() => uniqueNames(cats.value.map((cat) => cat.faction)));
const modelNames = computed(() =>
    uniqueNames(
        cats.value.filter((cat) => cat.type === species.value.type).map((cat) => cat.model),
    ),
);

const unit = computed<Aerocat & Landcat>(() => {
    const crew = form.crew.trim() || undefined;
    const equipment = form.equipment.filter((item) => item.name?.trim());

    // JSON.stringify leaves out anything undefined, so empty fields don't end up in the file
    return {
        creator: form.creator.trim(),
        name: form.name.trim(),
        dateAdded: form.dateAdded,
        model: form.model.trim(),
        copilot: species.value.type === CatType.Aerocat ? crew : undefined,
        crewmate: species.value.type === CatType.Landcat ? crew : undefined,
        faction: form.faction.trim() || undefined,
        description: form.description.trim() || undefined,
        weight: form.weight || undefined,
        height: form.height || undefined,
        equipment: equipment.length ? equipment : undefined,
        // The site uses the first gallery picture as the thumbnail
        galleryImagePaths: [
            ...picturePaths(PictureRole.Thumbnail),
            ...picturePaths(PictureRole.Gallery),
        ],
        referenceSheetsPath: picturePaths(PictureRole.ReferenceSheet),
        // Protos don't have a legacy version
        outdated: species.value.type === CatType.Proto ? undefined : false,
    };
});

const json = computed(() => JSON.stringify(unit.value, null, 2));

const checks = computed<Check[]>(() => {
    const { creator, name, model, dateAdded } = unit.value;
    const nameTaken = cats.value.some((cat) => isSameName(cat.name, name));
    const thumbnails = picturePaths(PictureRole.Thumbnail).length;

    return [
        creatorCheck(creator),
        {
            passed: !!name && !nameTaken,
            text: !name
                ? 'Add a unit name'
                : nameTaken
                  ? 'Another unit already has this name'
                  : 'Name is not taken',
        },
        { passed: !!model, text: model ? 'Model is filled in' : 'Add a model' },
        { passed: !!dateAdded, text: dateAdded ? 'Date is set' : 'Pick a date' },
        {
            passed: !!form.folder.trim() && thumbnails === 1,
            text: !form.pictures.length
                ? 'Choose the picture folder'
                : !form.folder.trim()
                  ? 'Add the folder name'
                  : thumbnails === 1
                    ? 'Has one thumbnail'
                    : 'Pick one picture as the thumbnail',
        },
    ];
});

const isReady = computed(() => checks.value.every((check) => check.passed || check.isWarning));

const copyLabel = computed(() => {
    if (!isReady.value) {
        return 'Fix the items above';
    }
    if (copyFailed.value) {
        return "Couldn't copy, select the text above";
    }
    return copiedJson.value === json.value ? 'Copied' : 'Copy JSON';
});

function creatorCheck(creator = ''): Check {
    if (!creator) {
        return { passed: false, text: 'Pick a creator' };
    }

    const match = creatorNames.value.find((name) => isSameName(name, creator));
    if (match === creator) {
        return { passed: true, text: 'Creator is in creators.json' };
    }
    if (match) {
        return { passed: false, text: `Write the creator as "${match}"` };
    }

    // The page only knows the creators from the last deploy, so a new one doesn't block copying
    return {
        passed: false,
        isWarning: true,
        text: `"${creator}" is new here. Make sure they're in creators.json too`,
    };
}

async function copyJson() {
    try {
        await navigator.clipboard.writeText(json.value);
        copiedJson.value = json.value;
        copyFailed.value = false;
    } catch {
        copyFailed.value = true;
    }
}

function onFolderChosen(event: Event) {
    const input = event.target as HTMLInputElement;
    const { folder, pictures } = readFolder([...(input.files ?? [])]);
    // Lets the same folder be chosen again after its files change
    input.value = '';

    form.folder = folder;
    form.pictures = pictures;
}

function picturePaths(role: PictureRole) {
    return form.pictures
        .filter((picture) => picture.role === role)
        .map((picture) => ({ path: `${form.folder.trim()}/${picture.name}` }));
}

// Keeps one spelling of each name, so "SU-57 Felon" and "Su-57 Felon" aren't both suggested
function uniqueNames(names: (string | undefined)[]) {
    const unique = new Map<string, string>();
    names.forEach((name) => {
        const trimmed = name?.trim();
        if (trimmed && !unique.has(trimmed.toLowerCase())) {
            unique.set(trimmed.toLowerCase(), trimmed);
        }
    });
    return [...unique.values()].sort((a, b) => a.localeCompare(b));
}

function isSameName(a = '', b = '') {
    return a.trim().toLowerCase() === b.trim().toLowerCase();
}

// Today in the "2026-12-27" format the JSON files use, in local time
function today() {
    const date = new Date();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
}
</script>
