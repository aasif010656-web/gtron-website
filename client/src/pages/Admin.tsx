import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout, { type DashboardNavigationItem } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Boxes, Download, ExternalLink, Eye, EyeOff, FolderCog, ImageUp, LayoutDashboard, Loader2, Pencil, Plus, Save, Search, Tag } from "lucide-react";
import { type ChangeEvent, useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";

type AdminProduct = {
  id: number;
  categoryId: number;
  categoryName: string;
  modelNumber: string;
  title: string;
  description: string;
  specifications: string | null;
  price: string | null;
  imageUrl: string | null;
  imageKey: string | null;
  isVisible: boolean;
  displayOrder: number;
};

type ProductForm = {
  categoryId: number;
  modelNumber: string;
  title: string;
  description: string;
  specifications: string;
  price: string;
  isVisible: boolean;
  displayOrder: string;
};

const navigationItems: DashboardNavigationItem[] = [
  { icon: LayoutDashboard, label: "Products", path: "/admin" },
  { icon: FolderCog, label: "Categories", path: "/admin/categories" },
];

const imageMimeTypes = ["image/jpeg", "image/png", "image/webp"] as const;

const getFormValues = (product: AdminProduct): ProductForm => ({
  categoryId: product.categoryId,
  modelNumber: product.modelNumber,
  title: product.title,
  description: product.description,
  specifications: (() => { try { const parsed = JSON.parse(product.specifications ?? "[]"); return Array.isArray(parsed) ? parsed.join("\n") : ""; } catch { return ""; } })(),
  price: product.price ?? "",
  isVisible: product.isVisible,
  displayOrder: String(product.displayOrder),
});

async function readImageAsBase64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("The selected image could not be read."));
    reader.onload = () => {
      const value = String(reader.result ?? "");
      resolve(value.includes(",") ? value.split(",", 2)[1] : value);
    };
    reader.readAsDataURL(file);
  });
}

function CategoryRow({ category }: { category: { id: number; name: string; productCount: number; displayOrder: number; isVisible: boolean } }) {
  const utils = trpc.useUtils();
  const [displayOrder, setDisplayOrder] = useState(String(category.displayOrder));
  const [isVisible, setIsVisible] = useState(category.isVisible);
  const updateCategory = trpc.admin.categories.update.useMutation({
    onSuccess: () => {
      void utils.admin.categories.list.invalidate();
      void utils.catalogue.categories.invalidate();
      void utils.catalogue.products.invalidate();
    },
  });

  const save = async () => {
    await updateCategory.mutateAsync({
      categoryId: category.id,
      displayOrder: Number(displayOrder) || 0,
      isVisible,
    });
  };

  return (
    <div className="category-row">
      <div><strong>{category.name}</strong><span>{category.productCount} products</span></div>
      <Input aria-label={`${category.name} display order`} type="number" min="0" value={displayOrder} onChange={event => setDisplayOrder(event.target.value)} />
      <button type="button" className={`visibility-toggle ${isVisible ? "is-visible" : ""}`} onClick={() => setIsVisible(value => !value)}>{isVisible ? <Eye size={15} /> : <EyeOff size={15} />}{isVisible ? "Visible" : "Hidden"}</button>
      <Button size="sm" variant="outline" onClick={() => void save()} disabled={updateCategory.isPending}><Save size={14} />{updateCategory.isPending ? "Saving" : "Save"}</Button>
    </div>
  );
}

function ProductEditor({
  product,
  categories,
  onClose,
}: {
  product: AdminProduct | null;
  categories: Array<{ id: number; name: string }>;
  onClose: () => void;
}) {
  const utils = trpc.useUtils();
  const [form, setForm] = useState<ProductForm | null>(product ? getFormValues(product) : null);
  const [notice, setNotice] = useState<string | null>(null);
  const updateProduct = trpc.admin.products.update.useMutation();
  const uploadImage = trpc.admin.products.uploadImage.useMutation();

  useEffect(() => {
    setForm(product ? getFormValues(product) : null);
    setNotice(null);
  }, [product]);

  const close = () => {
    setNotice(null);
    onClose();
  };

  const save = async () => {
    if (!product || !form) return;
    setNotice(null);
    try {
      await updateProduct.mutateAsync({
        productId: product.id,
        categoryId: form.categoryId,
        modelNumber: form.modelNumber.trim(),
        title: form.title,
        description: form.description,
        specifications: form.specifications.split("\n").map(value => value.replace(/^[•\-]\s*/, "").trim()).filter(Boolean),
        price: form.price.trim() || null,
        isVisible: form.isVisible,
        displayOrder: Number(form.displayOrder) || 0,
      });
      await Promise.all([
        utils.admin.products.list.invalidate(),
        utils.catalogue.products.invalidate(),
        utils.catalogue.categories.invalidate(),
      ]);
      close();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The product could not be saved.");
    }
  };

  const replaceImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!product || !file) return;
    setNotice(null);
    if (!imageMimeTypes.includes(file.type as (typeof imageMimeTypes)[number])) {
      setNotice("Please choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 5_000_000) {
      setNotice("Please choose an image smaller than 5 MB.");
      return;
    }

    try {
      const base64 = await readImageAsBase64(file);
      await uploadImage.mutateAsync({ productId: product.id, fileName: file.name, mimeType: file.type as (typeof imageMimeTypes)[number], base64 });
      await Promise.all([utils.admin.products.list.invalidate(), utils.catalogue.products.invalidate()]);
      setNotice("Product image updated. Save other changes separately if required.");
      event.target.value = "";
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The image could not be uploaded.");
    }
  };

  return (
    <Dialog open={Boolean(product)} onOpenChange={open => !open && close()}>
      <DialogContent className="admin-dialog max-h-[92vh] overflow-y-auto sm:max-w-3xl">
        {product && form ? <>
          <DialogHeader><DialogTitle>EDIT PRODUCT</DialogTitle><DialogDescription>{product.modelNumber} · Update its customer-facing catalogue information.</DialogDescription></DialogHeader>
          <div className="editor-grid">
            <div className="editor-image-wrap">
              {product.imageUrl ? <img src={product.imageUrl} alt={product.modelNumber} /> : <div className="editor-placeholder">NO IMAGE</div>}
              <label className="image-upload"><ImageUp size={16} />{uploadImage.isPending ? "Uploading…" : "Replace image"}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={replaceImage} disabled={uploadImage.isPending} /></label>
              <small>JPG, PNG, or WebP · max. 5 MB</small>
            </div>
            <div className="editor-fields">
              <label>MODEL NUMBER<Input value={form.modelNumber} onChange={event => setForm({ ...form, modelNumber: event.target.value })} /></label>
              <label>CATEGORY<select value={form.categoryId} onChange={event => setForm({ ...form, categoryId: Number(event.target.value) })}>{categories.map(category => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
              <label>PRODUCT NAME<Input value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} /></label>
              <label>PRICE<Input placeholder="e.g. 12.990 KD" value={form.price} onChange={event => setForm({ ...form, price: event.target.value })} /></label>
              <label>DISPLAY ORDER<Input type="number" min="0" value={form.displayOrder} onChange={event => setForm({ ...form, displayOrder: event.target.value })} /></label>
              <label className="editor-visibility"><input type="checkbox" checked={form.isVisible} onChange={event => setForm({ ...form, isVisible: event.target.checked })} /> Show this product in the public catalogue</label>
            </div>
          </div>
          <label className="description-field">DESCRIPTION<Textarea value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} rows={5} /></label>
          <label className="description-field">KEY SPECIFICATIONS <small>One feature per line. These are shown in product details and used by search.</small><Textarea value={form.specifications} onChange={event => setForm({ ...form, specifications: event.target.value })} rows={7} placeholder={"1000W copper motor\n1.5L liquidising jar\nThree-speed rotary control"} /></label>
          {notice ? <p className="editor-notice">{notice}</p> : null}
          <DialogFooter><Button variant="outline" onClick={close}>Cancel</Button><Button onClick={() => void save()} disabled={updateProduct.isPending}>{updateProduct.isPending ? <Loader2 className="animate-spin" /> : <Save />}{updateProduct.isPending ? "Saving" : "Save product"}</Button></DialogFooter>
        </> : null}
      </DialogContent>
    </Dialog>
  );
}

function ProductCreateDialog({ open, categories, onClose }: { open: boolean; categories: Array<{ id: number; name: string }>; onClose: () => void }) {
  const utils = trpc.useUtils();
  const emptyForm = (): ProductForm => ({ categoryId: categories[0]?.id ?? 0, modelNumber: "", title: "", description: "", specifications: "", price: "", isVisible: true, displayOrder: "0" });
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const createProduct = trpc.admin.products.create.useMutation();
  const uploadImage = trpc.admin.products.uploadImage.useMutation();
  const saving = createProduct.isPending || uploadImage.isPending;

  useEffect(() => {
    if (!open) return;
    setForm(emptyForm());
    setImageFile(null);
    setNotice(null);
  }, [open, categories]);

  const chooseImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;
    if (!imageMimeTypes.includes(file.type as (typeof imageMimeTypes)[number]) || file.size > 5_000_000) {
      setNotice("Choose a JPG, PNG, or WebP image smaller than 5 MB.");
      event.target.value = "";
      return;
    }
    setNotice(null);
    setImageFile(file);
  };

  const save = async () => {
    if (!form.categoryId) return setNotice("Choose a product category before saving.");
    setNotice(null);
    try {
      const result = await createProduct.mutateAsync({
        categoryId: form.categoryId,
        modelNumber: form.modelNumber.trim(),
        title: form.title.trim(),
        description: form.description.trim(),
        specifications: form.specifications.split("\n").map(value => value.replace(/^[•\-]\s*/, "").trim()).filter(Boolean),
        price: form.price.trim() || null,
        isVisible: form.isVisible,
        displayOrder: Number(form.displayOrder) || 0,
      });
      if (imageFile) {
        const base64 = await readImageAsBase64(imageFile);
        await uploadImage.mutateAsync({ productId: result.productId, fileName: imageFile.name, mimeType: imageFile.type as (typeof imageMimeTypes)[number], base64 });
      }
      await Promise.all([utils.admin.products.list.invalidate(), utils.catalogue.products.invalidate(), utils.catalogue.categories.invalidate()]);
      onClose();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The product could not be created.");
    }
  };

  return <Dialog open={open} onOpenChange={nextOpen => !nextOpen && onClose()}><DialogContent className="admin-dialog max-h-[92vh] overflow-y-auto sm:max-w-3xl"><DialogHeader><DialogTitle>ADD PRODUCT</DialogTitle><DialogDescription>Create a new catalogue item and optionally attach a product image.</DialogDescription></DialogHeader><div className="editor-grid"><div className="editor-image-wrap"><div className="editor-placeholder"><ImageUp size={28} /><span>{imageFile ? imageFile.name : "NO IMAGE SELECTED"}</span></div><label className="image-upload"><ImageUp size={16} />{imageFile ? "Change image" : "Choose image"}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseImage} disabled={saving} /></label><small>JPG, PNG, or WebP · max. 5 MB · optional</small></div><div className="editor-fields"><label>MODEL NUMBER<Input placeholder="e.g. GT-0001" value={form.modelNumber} onChange={event => setForm({ ...form, modelNumber: event.target.value })} /></label><label>CATEGORY<select value={form.categoryId} onChange={event => setForm({ ...form, categoryId: Number(event.target.value) })}>{categories.map(category => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label><label>PRODUCT NAME<Input placeholder="e.g. GTRON Mixer Grinder" value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} /></label><label>PRICE<Input placeholder="e.g. 12.990 KD" value={form.price} onChange={event => setForm({ ...form, price: event.target.value })} /></label><label>DISPLAY ORDER<Input type="number" min="0" value={form.displayOrder} onChange={event => setForm({ ...form, displayOrder: event.target.value })} /></label><label className="editor-visibility"><input type="checkbox" checked={form.isVisible} onChange={event => setForm({ ...form, isVisible: event.target.checked })} /> Show this product in the public catalogue</label></div></div><label className="description-field">DESCRIPTION<Textarea value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} rows={5} placeholder="Write a concise customer-facing description." /></label><label className="description-field">KEY SPECIFICATIONS <small>One feature per line. These appear in product details and search.</small><Textarea value={form.specifications} onChange={event => setForm({ ...form, specifications: event.target.value })} rows={7} placeholder={"1000W copper motor\n1.5L liquidising jar\nThree-speed rotary control"} /></label>{notice ? <p className="editor-notice">{notice}</p> : null}<DialogFooter><Button variant="outline" onClick={onClose} disabled={saving}>Cancel</Button><Button onClick={() => void save()} disabled={saving}>{saving ? <Loader2 className="animate-spin" /> : <Plus />}{saving ? "Creating" : "Create product"}</Button></DialogFooter></DialogContent></Dialog>;
}

export default function Admin() {
  const { user, loading } = useAuth();
  const [location, setLocation] = useLocation();
  const isCategoriesView = location === "/admin/categories";
  const [search, setSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);
  const isAdmin = user?.role === "admin";
  useEffect(() => {
    if (!loading && !isAdmin) setLocation("/");
  }, [loading, isAdmin, setLocation]);
  const { data: products = [], isLoading: productsLoading } = trpc.admin.products.list.useQuery(undefined, { enabled: isAdmin });
  const { data: categories = [], isLoading: categoriesLoading } = trpc.admin.categories.list.useQuery(undefined, { enabled: isAdmin });
  const exportCatalogue = trpc.admin.products.exportCatalogue.useQuery(undefined, { enabled: false });
  const visibleProducts = useMemo(() => products.filter(product => product.isVisible).length, [products]);
  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter(product => {
      const matchesCategory = selectedCategoryId === "all" || String(product.categoryId) === selectedCategoryId;
      const matchesQuery = !query || [product.modelNumber, product.title, product.categoryName].some(value => value.toLowerCase().includes(query));
      return matchesCategory && matchesQuery;
    });
  }, [products, search, selectedCategoryId]);

  const downloadBackup = async () => {
    const result = await exportCatalogue.refetch();
    if (!result.data) return;
    const blob = new Blob([JSON.stringify(result.data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `gtron-catalogue-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout navigationItems={navigationItems} title="GTRON ADMIN">
      <div className="admin-shell">
        <header className="admin-header"><div><p className="admin-eyebrow">GTRON / CATALOGUE CONTROL</p><h1>{isCategoriesView ? "CATEGORY CONTROL" : "PRODUCT CONTROL"}</h1><p>{isCategoriesView ? "Set the display order and public visibility for each product category." : "Manage the current ZIP catalogue images, product information, public visibility, and prices."}</p></div><a href="/" className="storefront-link"><ExternalLink size={15} /> VIEW STOREFRONT</a></header>
        {loading ? <div className="admin-empty"><Loader2 className="animate-spin" /> Loading account…</div> : null}
        {!loading && !isAdmin ? <div className="admin-empty"><Tag size={23} /><strong>ADMIN ACCESS REQUIRED</strong><p>Sign in with the GTRON owner account to manage this catalogue.</p></div> : null}
        {isAdmin && !isCategoriesView ? <>
          <div className="admin-stats"><div><span>TOTAL PRODUCTS</span><strong>{products.length}</strong></div><div><span>PUBLICLY VISIBLE</span><strong>{visibleProducts}</strong></div><div><span>PRICES NOT SET</span><strong>{products.filter(product => !product.price).length}</strong></div><div><span>IMAGES LINKED</span><strong>{products.filter(product => product.imageUrl).length}</strong></div></div>
          <div className="admin-toolbar"><div className="search-box"><Search size={17} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search model, product, category…" /></div><select className="admin-category-filter" aria-label="Filter products by category" value={selectedCategoryId} onChange={event => setSelectedCategoryId(event.target.value)}><option value="all">All categories</option>{categories.map(category => <option value={category.id} key={category.id}>{category.name}</option>)}</select><div className="admin-toolbar-actions"><span>{filteredProducts.length} shown</span><Button size="sm" variant="outline" onClick={() => void downloadBackup()} disabled={exportCatalogue.isFetching}><Download size={15} /> {exportCatalogue.isFetching ? "Preparing" : "Backup"}</Button><Button size="sm" onClick={() => setIsCreatingProduct(true)}><Plus size={15} /> Add product</Button></div></div>
          {productsLoading ? <div className="admin-empty"><Loader2 className="animate-spin" /> Loading products…</div> : <div className="product-admin-grid">{filteredProducts.map(product => <article className={`admin-product-card ${product.isVisible ? "" : "is-hidden"}`} key={product.id}><div className="admin-product-image">{product.imageUrl ? <img src={product.imageUrl} alt={product.modelNumber} onError={event => { event.currentTarget.style.display = "none"; }} /> : <div>NO IMAGE</div>}{!product.isVisible ? <span>HIDDEN</span> : null}</div><div className="admin-product-copy"><p>{product.categoryName}</p><h2>{product.modelNumber}</h2><h3>{product.title}</h3><div><strong>{product.price ?? "PRICE NOT SET"}</strong><Button size="sm" variant="outline" onClick={() => setEditingProduct(product)}><Pencil size={14} /> Edit</Button></div></div></article>)}</div>}
        </> : null}
        {isAdmin && isCategoriesView ? <>
          <div className="admin-toolbar category-heading"><div><FolderCog size={19} /><strong>10 PRODUCT CATEGORIES</strong></div><Button variant="outline" onClick={() => setLocation("/admin")}><Boxes size={15} /> Manage products</Button></div>
          {categoriesLoading ? <div className="admin-empty"><Loader2 className="animate-spin" /> Loading categories…</div> : <div className="category-list">{categories.map(category => <CategoryRow category={category} key={category.id} />)}</div>}
        </> : null}
      </div>
      <ProductEditor product={editingProduct} categories={categories} onClose={() => setEditingProduct(null)} />
      <ProductCreateDialog open={isCreatingProduct} categories={categories} onClose={() => setIsCreatingProduct(false)} />
      <style>{`
        .admin-shell{min-height:calc(100vh - 2rem);background:#f6f4f0;padding:clamp(20px,4vw,54px);color:#17191d}.admin-header{display:flex;justify-content:space-between;gap:28px;align-items:flex-start;border-bottom:1px solid #dcd7cf;padding-bottom:28px}.admin-eyebrow{margin:0 0 9px;color:#e23a3f;font-size:10px;letter-spacing:1.6px;font-weight:800}.admin-header h1{font-family:"Barlow Condensed",sans-serif;font-size:clamp(42px,5vw,76px);line-height:.82;margin:0;letter-spacing:-1.5px}.admin-header>div>p:last-child{max-width:560px;margin:16px 0 0;color:#66615b;font-size:14px;line-height:1.6}.storefront-link{display:inline-flex;align-items:center;gap:8px;white-space:nowrap;color:#1b1d20;text-decoration:none;border:1px solid #1b1d20;padding:11px 13px;font-size:10px;font-weight:800;letter-spacing:1px}.storefront-link:hover{background:#1b1d20;color:#fff}.admin-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:27px 0}.admin-stats div{background:#16181c;color:#fff;padding:17px 19px;min-height:90px}.admin-stats span{display:block;color:#a8a59e;font-size:9px;letter-spacing:1.1px}.admin-stats strong{display:block;font:600 32px/1 "Barlow Condensed",sans-serif;color:#fff;margin-top:13px}.admin-toolbar{display:flex;align-items:center;justify-content:space-between;gap:18px;margin-bottom:22px}.admin-toolbar>span{color:#777169;font-size:11px;letter-spacing:1px}.search-box{display:flex;align-items:center;gap:10px;max-width:420px;width:100%;background:#fff;border:1px solid #ddd8d1;padding:0 12px}.search-box input{width:100%;border:0;outline:0;background:transparent;padding:13px 0;font-size:13px}.admin-category-filter{height:43px;border:1px solid #ddd8d1;background:#fff;padding:0 11px;color:#3f3b36;font-size:12px}.product-admin-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(255px,1fr));gap:15px}.admin-product-card{background:#fff;border:1px solid #dfdad3;min-width:0;transition:transform .18s var(--ease-out),box-shadow .18s var(--ease-out)}.admin-product-card:hover{transform:translateY(-4px);box-shadow:0 15px 28px rgba(22,20,17,.09)}.admin-product-card.is-hidden{opacity:.58}.admin-product-image{aspect-ratio:1/0.74;background:#eeece7;position:relative;display:grid;place-items:center;overflow:hidden}.admin-product-image img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply}.admin-product-image>div{font-size:11px;letter-spacing:1px;color:#79736b}.admin-product-image span{position:absolute;top:10px;right:10px;background:#1b1d20;color:#fff;padding:5px 7px;font-size:9px;font-weight:800;letter-spacing:1px}.admin-product-copy{padding:15px}.admin-product-copy p{margin:0 0 6px;color:#e23a3f;font-size:9px;letter-spacing:1.3px;font-weight:800;text-transform:uppercase}.admin-product-copy h2{margin:0;font:600 25px/.95 "Barlow Condensed",sans-serif}.admin-product-copy h3{margin:7px 0 18px;color:#706b64;font-size:12px;font-weight:500;min-height:30px}.admin-product-copy>div{border-top:1px solid #e4e0da;padding-top:12px;display:flex;align-items:center;justify-content:space-between;gap:10px}.admin-product-copy strong{font:600 15px "Barlow Condensed",sans-serif;color:#e23a3f;letter-spacing:.4px}.admin-empty{margin-top:27px;border:1px dashed #cfc8be;min-height:210px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:10px;color:#716b63;text-align:center;font-size:12px}.admin-empty strong{font-size:11px;letter-spacing:1.3px;color:#25272b}.admin-empty p{margin:0;max-width:320px}.category-heading>div{display:flex;align-items:center;gap:9px;font-size:11px;letter-spacing:1.2px}.category-list{display:grid;gap:10px}.category-row{display:grid;grid-template-columns:minmax(170px,1fr) 100px 112px 95px;gap:12px;align-items:center;padding:15px;background:#fff;border:1px solid #ded9d1}.category-row>div strong{display:block;font-size:14px}.category-row>div span{display:block;margin-top:4px;color:#716b63;font-size:11px}.visibility-toggle{display:flex;align-items:center;gap:6px;justify-content:center;border:1px solid #d8d3cb;background:#f3f0eb;color:#67625c;padding:9px 7px;font-size:10px;font-weight:800}.visibility-toggle.is-visible{background:#18211f;border-color:#18211f;color:#fff}.admin-dialog{background:#fbfaf8!important;color:#17191d}.admin-dialog [data-slot=dialog-title]{font:600 34px/.9 "Barlow Condensed",sans-serif;letter-spacing:.4px}.editor-grid{display:grid;grid-template-columns:220px minmax(0,1fr);gap:24px;margin:7px 0}.editor-image-wrap{background:#f0ede7;min-height:255px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px}.editor-image-wrap img{width:100%;height:205px;object-fit:contain;mix-blend-mode:multiply}.editor-placeholder{height:205px;display:grid;place-items:center;color:#777169;font-size:10px;letter-spacing:1px}.image-upload{margin-top:10px;display:inline-flex;align-items:center;justify-content:center;gap:7px;background:#17191d;color:#fff;padding:9px 10px;font-size:10px;font-weight:800;letter-spacing:.8px;cursor:pointer}.image-upload input{display:none}.editor-image-wrap small{margin-top:8px;color:#767169;font-size:10px}.editor-fields{display:grid;grid-template-columns:1fr 1fr;gap:12px}.editor-fields label,.description-field{display:flex;flex-direction:column;gap:6px;font-size:9px;font-weight:800;letter-spacing:1px;color:#67615b}.editor-fields label:first-child,.editor-fields label:nth-child(2),.editor-fields label:nth-child(3){grid-column:1/-1}.editor-fields select{height:36px;border:1px solid #d9d4cc;background:#fff;padding:0 10px;font-size:13px}.editor-visibility{grid-column:1/-1!important;flex-direction:row!important;align-items:center;gap:8px!important;letter-spacing:0!important;font-size:12px!important;font-weight:600!important}.editor-visibility input{accent-color:#e23a3f}.description-field textarea{border:1px solid #d9d4cc;background:#fff;resize:vertical;font-size:13px;font-weight:400;letter-spacing:0;line-height:1.5}.editor-notice{margin:0;border-left:3px solid #e23a3f;background:#f3ede8;padding:10px 12px;color:#4a4641;font-size:12px}
        @media(max-width:900px){.admin-stats{grid-template-columns:repeat(2,1fr)}.admin-header{flex-direction:column}.category-row{grid-template-columns:1fr 90px 104px 84px}.editor-grid{grid-template-columns:1fr}.editor-image-wrap{min-height:180px}.editor-image-wrap img{height:150px}.editor-placeholder{height:150px}}
        @media(max-width:560px){.admin-shell{padding:22px 16px}.admin-stats{grid-template-columns:1fr 1fr;gap:8px}.admin-stats div{padding:14px}.admin-toolbar{align-items:flex-start;flex-direction:column}.product-admin-grid{grid-template-columns:1fr}.category-row{grid-template-columns:1fr 76px;gap:10px}.category-row .visibility-toggle,.category-row button{grid-row:2}.category-row .visibility-toggle{grid-column:1}.category-row button{grid-column:2}.storefront-link{width:100%;justify-content:center}.admin-dialog{width:calc(100vw - 24px)!important;max-width:none!important;max-height:calc(100dvh - 24px)!important;padding:18px!important;border-radius:18px!important}.admin-dialog [data-slot=dialog-title]{font-size:30px}.admin-dialog [data-slot=dialog-description]{font-size:11px;line-height:1.45}.editor-grid{gap:14px;margin:0}.editor-image-wrap{min-height:190px;padding:12px}.editor-image-wrap img,.editor-placeholder{height:135px}.image-upload{width:100%;min-height:42px}.editor-fields{grid-template-columns:1fr;gap:11px}.editor-fields label{grid-column:1/-1}.description-field{gap:7px}.description-field textarea{min-height:116px;padding:10px;font-size:14px}.admin-dialog [data-slot=dialog-footer]{position:sticky;bottom:-18px;margin:0 -18px -18px;padding:12px 18px;background:#fbfaf8;border-top:1px solid #ded9d1;display:grid;grid-template-columns:1fr 1.25fr;gap:8px}.admin-dialog [data-slot=dialog-footer] button{width:100%;min-height:42px}}
        .admin-toolbar-actions{display:flex;align-items:center;gap:12px;white-space:nowrap}.admin-toolbar-actions>span{color:#777169;font-size:11px;letter-spacing:1px}.editor-placeholder{gap:8px;text-align:center}.editor-placeholder svg{color:#e23a3f}
        @media(max-width:560px){.admin-toolbar-actions{width:100%;justify-content:space-between}.admin-toolbar-actions button{min-height:40px}.editor-placeholder span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}}
      `}</style>
    </DashboardLayout>
  );
}
