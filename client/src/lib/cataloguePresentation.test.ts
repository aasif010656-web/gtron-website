import { describe, expect, it } from "vitest";
import { matchesCatalogueSearch } from "./cataloguePresentation";

const product = {
  modelNumber: "GT-1115",
  title: "GTRON 3-in-1 Mixer Grinder",
  description: "A high-performance mixer grinder for everyday home cooking.",
  categoryName: "Mixer Grinder",
  specifications: JSON.stringify(["1000W copper motor", "Three stainless-steel jars", "Designed in Japan"]),
};

describe("matchesCatalogueSearch", () => {
  it("matches model number, product title, category, and description without case sensitivity", () => {
    expect(matchesCatalogueSearch(product, "1115")).toBe(true);
    expect(matchesCatalogueSearch(product, "1000W mixer")).toBe(true);
    expect(matchesCatalogueSearch(product, "steel jar grinder")).toBe(true);
    expect(matchesCatalogueSearch(product, "Japan design")).toBe(true);
    expect(matchesCatalogueSearch(product, "EVERYDAY HOME")).toBe(true);
  });

  it("returns every product for an empty search and rejects unrelated searches", () => {
    expect(matchesCatalogueSearch(product, "  ")).toBe(true);
    expect(matchesCatalogueSearch(product, "washing machine")).toBe(false);
  });

  it("matches multi-word natural-language queries using verified technical specifications", () => {
    expect(matchesCatalogueSearch(product, "1000 watt copper motor")).toBe(true);
    expect(matchesCatalogueSearch(product, "three steel jars japan")).toBe(true);
  });
});
