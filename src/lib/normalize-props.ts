import { createNormalizer } from "@zag-js/types";

const propMap: Record<string, string> = {
  onFocus: "onFocusin",
  onBlur: "onFocusout",
  onChange: "onInput",
  onDoubleClick: "onDblclick",
  htmlFor: "for",
  className: "class",
  defaultValue: "value",
  defaultChecked: "checked",
  children: " x-html",
};

// SVG attributes that should preserve their case
const caseSensitiveSvgAttrs = new Set<string>(["viewBox", "preserveAspectRatio"]);

// Kept for callers that render props into an HTML string rather than through `spreadProps`
// export function toStyleString(style: any) {
// let string = "";
// for (let key in style) {
// const value = style[key];
// if (value === null || value === undefined) continue;
// if (!key.startsWith("--")) key = key.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`);
// string += `${key}:${value};`;
// }
// return string;
// }

export const normalizeProps = createNormalizer((props: Record<string, string>) => {
  const normalized: Record<string, string> = {};
  for (const prop in props) {
    const value = props[prop];
    const key = propMap[prop] ?? prop;
    // Preserve case for SVG Attributes, lowerCase everything else
    normalized[caseSensitiveSvgAttrs.has(key) ? key : key.toLowerCase()] = value;
  }
  return normalized;
});
