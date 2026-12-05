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

function toAlpineProp(key: string) {
  if (key in propMap) return propMap[key];
  if (preserveKeys.has(key)) return key;
  return key.toLowerCase();
}

export const normalizeProps = createNormalizer((props: Record<string, string>) => {
  const normalized: Record<string, string> = {};
  for (const key in props) {
    const value = props[key];
    normalized[toAlpineProp(key)] = value;
  }
  return normalized;
});
