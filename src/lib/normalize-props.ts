import { createNormalizer } from "@zag-js/types";

const propMap: Record<string, string> = {
  onFocus: "onfocusin",
  onBlur: "onfocusout",
  onChange: "oninput",
  onDoubleClick: "ondblclick",
  htmlFor: "for",
  className: "class",
  defaultValue: "value",
  defaultChecked: "checked",
  children: " x-html",
};

const preserveKeys = new Set<string>(
  "viewBox,className,preserveAspectRatio,fillRule,clipPath,clipRule,strokeWidth,strokeLinecap,strokeLinejoin,strokeDasharray,strokeDashoffset,strokeMiterlimit".split(
    ",",
  ),
);

function toAlpineStyle(style: Record<string, unknown>) {
  const normalized: Record<string, unknown> = {};
  for (const key in style) {
    if (style[key] === undefined) continue;
    const name = key.replace(/([A-Z])/g, "-$1").toLowerCase();
    normalized[name] = style[key];
  }

  return normalized;
}

function toAlpineProp(key: string) {
  if (key in propMap) return propMap[key];
  if (preserveKeys.has(key)) return key;
  return key.toLowerCase();
}

export const normalizeProps = createNormalizer((props: Record<string, unknown>) => {
  const normalized: Record<string, unknown> = {};
  for (const key in props) {
    const value = key === "style" ? toAlpineStyle(props[key] as any) : props[key];
    normalized[toAlpineProp(key)] = value;
  }
  return normalized;
});
