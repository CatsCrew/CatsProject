import type { ChartItem } from '@/models/chart-item.model';

// Families whose variants don't share a designation ("Tornado ADV", "Tornado IDS"), or whose
// designation would put them in the wrong group (the US T26E1 is not a Soviet T-26).
const NAMED_FAMILIES = [
    'Arsenal Bird',
    'Centauro',
    'CV90',
    'Harrier',
    'Lynx',
    'M3A4 Lion',
    'Merkava',
    'Rafale',
    'Super Pershing',
    'Tornado',
];

// Letters then a number at the start of the name: "F-35" in "F-35B Lightning II".
// Old US Navy names keep the letter after the number: "F9F" in "F9F-5 Panther".
// A slash after the number means a mix of two models ("B-2/F-117A"), which is left alone.
const DESIGNATION = /^[a-z]+(?:\/[a-z]+)?[- ]?\d+(?![\d/])(?:[a-z](?=-\d))?/i;

// The family a model belongs to, or the full name when it has no recognisable family.
export function modelFamily(model: string): string {
    const name = model.trim();
    const family = NAMED_FAMILIES.find((f) => name.toLowerCase().includes(f.toLowerCase()));
    return family ?? name.match(DESIGNATION)?.[0] ?? name;
}

// Counts models by family, biggest first. A family is labelled "F-35" when it holds several
// variants, and keeps its full name ("B-2 Spirit") when every unit is the same model.
export function groupModels(models: (string | undefined)[]): ChartItem[] {
    const groups = new Map<string, { family: string; names: string[] }>();
    models.forEach((model) => {
        const name = model?.trim() || 'Unknown';
        const family = modelFamily(name);
        // "F-4", "F4" and "f 4" are the same family
        const key = family.toLowerCase().replace(/[- ]/g, '');
        const group = groups.get(key) ?? { family, names: [] };
        group.names.push(name);
        groups.set(key, group);
    });

    return [...groups.values()]
        .map(({ family, names }) => {
            const isSingleModel = new Set(names.map((name) => name.toLowerCase())).size === 1;
            return { label: isSingleModel ? names[0] : family, value: names.length };
        })
        .sort((a, b) => b.value - a.value);
}
