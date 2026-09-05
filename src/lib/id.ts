export function uniqueSlug(label: string, existingIds: string[], fallback = "item"): string {
  const base =
      label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || fallback;

  if (!existingIds.includes(base)) return base;

  let n = 2;
  while (existingIds.includes(`${ base }-${ n }`)) n += 1;
  return `${ base }-${ n }`;
}
