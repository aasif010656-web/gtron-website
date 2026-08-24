export type CatalogueActionProduct = {
  modelNumber: string;
  title: string;
  description: string;
};

export function buildProductShareUrl(baseUrl: string, modelNumber: string) {
  const url = new URL(baseUrl);
  url.searchParams.set("model", modelNumber);
  return url.toString();
}

export function buildWhatsAppEnquiryUrl(product: CatalogueActionProduct) {
  const message = encodeURIComponent(`Hello GTRON, I would like to enquire about ${product.modelNumber} - ${product.title}.`);
  return `https://wa.me/?text=${message}`;
}

export function getCatalogueLabels(language: "en" | "ml") {
  return language === "ml"
    ? { catalogue: "കാറ്റലോഗ്", about: "GTRON കുറിച്ച്", service: "സർവീസ്", admin: "അഡ്മിൻ", browse: "കാറ്റലോഗ് കാണുക", findService: "സർവീസ് കണ്ടെത്തുക", share: "ഷെയർ ചെയ്യുക", enquire: "WhatsApp വഴി ചോദിക്കുക", copied: "ലിങ്ക് copy ചെയ്തു", shared: "Product share ചെയ്തു" }
    : { catalogue: "Catalogue", about: "About", service: "Service", admin: "Admin", browse: "BROWSE THE CATALOGUE", findService: "FIND SERVICE", share: "Share product", enquire: "Enquire on WhatsApp", copied: "Link copied", shared: "Product shared" };
}
