export type SearchableProduct = {
  modelNumber: string;
  title: string;
  description: string;
  categoryName: string;
  specifications?: string | null;
};

export function parseSpecifications(value?: string | null) {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0) : [];
  } catch {
    return [];
  }
}

const queryAliases: Record<string, string[]> = {
  blender: ["mixer", "grinder", "jar"],
  washer: ["washing", "machine"],
  washing: ["washer", "machine"],
  iron: ["steam", "soleplate"],
  cooker: ["infrared", "cook"],
  kettle: ["boil", "water"],
  japan: ["japanese", "designed"],
};

function normalizeSearchText(value: string) {
  return value
    .toLocaleLowerCase()
    .replace(/(\d+(?:\.\d+)?)\s*(?:watts?|w)\b/g, "$1w")
    .replace(/\bwatts?\b/g, "w");
}

export function matchesCatalogueSearch(product: SearchableProduct, searchTerm: string) {
  const tokens = normalizeSearchText(searchTerm).match(/[a-z0-9]+(?:\.[0-9]+)?/g) ?? [];
  if (!tokens.length) return true;

  const searchableText = normalizeSearchText(
    [product.modelNumber, product.title, product.description, product.categoryName, ...parseSpecifications(product.specifications)].join(" "),
  );

  return tokens.every(token => searchableText.includes(token) || (queryAliases[token] ?? []).some(alias => searchableText.includes(alias)));
}
