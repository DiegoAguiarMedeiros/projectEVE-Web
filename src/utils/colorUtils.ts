const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;
const DEFAULT_FALLBACK_HEX = "#4ECDC4";

export function normalizeHexColor(hexColor?: string, fallback = DEFAULT_FALLBACK_HEX): string {
    if (!hexColor || !HEX_COLOR_REGEX.test(hexColor)) {
        return fallback;
    }
    if (hexColor.length === 4) {
        const r = hexColor[1];
        const g = hexColor[2];
        const b = hexColor[3];
        return `#${r}${r}${g}${g}${b}${b}`;
    }
    return hexColor;
}

export function getContrastColor(hexColor: string): string {
    const validHex = normalizeHexColor(hexColor);
    const r = parseInt(validHex.substring(1, 3), 16);
    const g = parseInt(validHex.substring(3, 5), 16);
    const b = parseInt(validHex.substring(5, 7), 16);

    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;

    return yiq >= 128 ? "#1F2937" : "#FFFFFF";
}

export function adjustBrightness(hexColor: string, percent: number): string {
    const validHex = normalizeHexColor(hexColor);
    const num = parseInt(validHex.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);

    // Extrair RGB sem usar bitwise
    const r = Math.floor(num / 65536);
    const g = Math.floor((num % 65536) / 256);
    const b = num % 256;

    const R = Math.min(255, Math.max(0, r + amt));
    const G = Math.min(255, Math.max(0, g + amt));
    const B = Math.min(255, Math.max(0, b + amt));

    return `#${(
        0x1000000 +
        R * 0x10000 +
        G * 0x100 +
        B
    ).toString(16).slice(1)}`;
}

