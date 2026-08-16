import { describe, expect, it } from "vitest";
import { matchesCatalogueSearch } from "./cataloguePresentation";

const product = {
  modelNumber: "GT-2302IRC",
  title: "Infrared Cooker",
  description: "A practical infrared cooker for everyday home cooking.",
  categoryName: "Infrared Cooker",
};

describe("matchesCatalogueSearch", () => {
  it("matches model number, product title, category, and description without case sensitivity", () => {
    expect(matchesCatalogueSearch(product, "2302")).toBe(true);
    expect(matchesCatalogueSearch(product, "infrared")).toBe(true);
    expect(matchesCatalogueSearch(product, "EVERYDAY HOME")).toBe(true);
  });

  it("returns every product for an empty search and rejects unrelated searches", () => {
    expect(matchesCatalogueSearch(product, "  ")).toBe(true);
    expect(matchesCatalogueSearch(product, "washing machine")).toBe(false);
  });
});
