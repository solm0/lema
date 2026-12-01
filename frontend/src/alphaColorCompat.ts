const COLOR_VARIABLES = [
  "--app-accent",
  "--app-warning",
  "--app-warning-subtle",
  ...["neutral", "green", "red"].flatMap((color) =>
    Array.from({ length: 9 }, (_, index) => `--app-${color}-${index + 1}00`),
  ),
] as const;

type Rgb = readonly [number, number, number];

function parseColor(value: string, rootStyle: CSSStyleDeclaration): Rgb | null {
  const color = value.trim();
  const hex = color.match(/^#([\da-f]{3}|[\da-f]{6})(?:[\da-f]{2})?$/i);
  if (hex) {
    const normalized = hex[1].length === 3
      ? hex[1].split("").map((part) => part + part).join("")
      : hex[1];
    return [
      Number.parseInt(normalized.slice(0, 2), 16),
      Number.parseInt(normalized.slice(2, 4), 16),
      Number.parseInt(normalized.slice(4, 6), 16),
    ];
  }

  const rgb = color.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];

  // Some theme palettes derive their softer shades with color-mix(). Older
  // WebViews cannot render it, so resolve the same variables in JavaScript.
  const mix = color.match(
    /^color-mix\(in\s+\w+,\s*var\((--[\w-]+)\)\s+([\d.]+)%,\s*var\((--[\w-]+)\)\s*\)$/i,
  );
  if (!mix) return null;

  const first = parseColor(rootStyle.getPropertyValue(mix[1]), rootStyle);
  const second = parseColor(rootStyle.getPropertyValue(mix[3]), rootStyle);
  if (!first || !second) return null;

  const weight = Number(mix[2]) / 100;
  return [
    Math.round(first[0] * weight + second[0] * (1 - weight)),
    Math.round(first[1] * weight + second[1] * (1 - weight)),
    Math.round(first[2] * weight + second[2] * (1 - weight)),
  ];
}

function applyLegacyAlphaColors() {
  const root = document.documentElement;
  const rootStyle = getComputedStyle(root);

  for (const variable of COLOR_VARIABLES) {
    const rgb = parseColor(rootStyle.getPropertyValue(variable), rootStyle);
    if (rgb) root.style.setProperty(`${variable}-rgb`, rgb.join(", "));
  }
}

export function installAlphaColorCompatibility() {
  if (typeof window === "undefined") return;

  const supportsColorMix = CSS.supports(
    "color",
    "color-mix(in srgb, red 50%, transparent)",
  );
  if (supportsColorMix) return;

  const root = document.documentElement;
  root.classList.add("legacy-alpha-colors");
  applyLegacyAlphaColors();

  const observer = new MutationObserver(() => requestAnimationFrame(applyLegacyAlphaColors));
  observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
}
