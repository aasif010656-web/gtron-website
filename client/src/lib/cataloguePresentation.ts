export type SearchableProduct = {
  modelNumber: string;
  title: string;
  description: string;
  categoryName: string;
};

export function matchesCatalogueSearch(product: SearchableProduct, searchTerm: string) {
  const query = searchTerm.trim().toLocaleLowerCase();
  if (!query) return true;

  return [product.modelNumber, product.title, product.description, product.categoryName]
    .some(value => value.toLocaleLowerCase().includes(query));
}
