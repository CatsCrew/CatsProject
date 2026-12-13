// Reads a design token (a CSS custom property from src/assets/tokens.scss) at runtime.
// Use it where a real colour string is needed instead of var(--name), such as Chart.js,
// which draws on a canvas and can't resolve CSS variables.
export function token(name: string, fallback = ''): string {
    if (typeof window === 'undefined') {
        return fallback;
    }
    const value = getComputedStyle(document.documentElement)
        .getPropertyValue(name.startsWith('--') ? name : `--${name}`)
        .trim();
    return value || fallback;
}
