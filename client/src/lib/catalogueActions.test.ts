import { describe, expect, it } from "vitest";
import { buildProductShareUrl, buildWhatsAppEnquiryUrl, getCatalogueLabels } from "./catalogueActions";

describe("catalogue actions", () => {
  it("builds a model-specific share URL", () => {
    expect(buildProductShareUrl("https://gtron.example/catalogue", "GT-1043HDB")).toBe("https://gtron.example/catalogue?model=GT-1043HDB");
  });

  it("builds a WhatsApp enquiry with model and title", () => {
    const url = buildWhatsAppEnquiryUrl({ modelNumber: "GT-1043HDB", title: "GTRON Blender", description: "" });
    expect(decodeURIComponent(url)).toContain("GT-1043HDB - GTRON Blender");
  });

  it("switches interface labels without changing product data", () => {
    expect(getCatalogueLabels("en").share).toBe("Share product");
    expect(getCatalogueLabels("ml").share).toBe("ഷെയർ ചെയ്യുക");
  });
});
