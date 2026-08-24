import {
  ArrowRight,
  ChevronRight,
  Copy,
  Tv,
  Globe2,
  Heart,
  Home as HomeIcon,
  MapPin,
  Menu,
  MessageCircle,
  PackageSearch,
  Phone,
  Search,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Store,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { trpc } from "@/lib/trpc";
import { matchesCatalogueSearch, parseSpecifications } from "@/lib/cataloguePresentation";
import { buildProductShareUrl, buildWhatsAppEnquiryUrl, getCatalogueLabels } from "@/lib/catalogueActions";
import { clearProductModelUrl, getBulbAriaLabel, HERO_BULB_GLOW_DURATION_MS, HERO_BULB_HINT, HERO_TV_BLINK_DURATION_MS, HERO_TV_HINT } from "@/lib/heroInteractions";

const assets = {
  // Use the verified CDN copies because the published site currently falls back to
  // index.html for root image paths, and the legacy hero object is PNG bytes served
  // with a .jpg name. Keeping these URLs centralized preserves the existing branding.
  hero: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663882401738/CpoeVcGLtklzgIsb.jpg",
  mark: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663882401738/edAVWLFIyRTYPTVr.png",
  logo: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663882401738/VsbsvaLkcljwJuma.png",
};

type CatalogueProduct = {
  id: number;
  modelNumber: string;
  title: string;
  description: string;
  specifications: string | null;
  price: string | null;
  imageUrl: string | null;
  categoryName: string;
};

type ServiceLocation = {
  region: string;
  label: string;
  phone?: string;
  address: string;
};

const serviceLocations: ServiceLocation[] = [
  { region: "India", label: "Regional support desk", phone: "+91 8606208889", address: "Trissur · Cochin · Calicut and more" },
  { region: "Sri Lanka", label: "The IT World", phone: "+94 76 777 4502", address: "Kirulapane Mawatha, Colombo 05" },
  { region: "Nepal", label: "GTRON Service Centre", phone: "+977 9804810208", address: "Dhanusha, Janakpur, State-2" },
  { region: "Bangladesh", label: "Regional service network", phone: "+88 01720234909", address: "Chittagong · Uttara, Dhaka" },
  { region: "Oman", label: "Regional support", phone: "+968 24522234", address: "Service assistance by phone" },
  { region: "Qatar", label: "Regional support", phone: "+974 44113511", address: "Service assistance by phone" },
];

function scrollToSection(sectionId: string) {
  document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function ProductCard({ product, onSelect }: { product: CatalogueProduct; onSelect: (product: CatalogueProduct) => void }) {
  const previewSpecifications = parseSpecifications(product.specifications).slice(0, 2);

  return (
    <article className="market-product-card">
      <button className="market-product-image" type="button" onClick={() => onSelect(product)} aria-label={`Open details for ${product.modelNumber}`}>
        <span className="market-product-tag">{product.categoryName}</span>
        {product.imageUrl ? (
          <>
            <img src={product.imageUrl} alt={`${product.title} — ${product.modelNumber}`} loading="lazy" onError={event => { event.currentTarget.style.display = "none"; event.currentTarget.parentElement?.classList.add("image-load-failed"); }} />
            <span className="market-image-fallback"><strong>G TRON</strong>{product.modelNumber}</span>
          </>
        ) : (
          <span className="market-image-placeholder"><strong>G TRON</strong>{product.modelNumber}</span>
        )}
        <span className="market-view-product">VIEW DETAILS <ArrowRight size={14} /></span>
      </button>
      <div className="market-product-copy">
        <p className="market-model">{product.modelNumber}</p>
        <h3>{product.title}</h3>
        <p className="market-description">{product.description}</p>
        {previewSpecifications.length ? <ul className="market-product-specs" aria-label={`Key features for ${product.modelNumber}`}>{previewSpecifications.map(specification => <li key={specification}>{specification}</li>)}</ul> : null}
        <div className="market-product-footer">
          <strong>{product.price || "GET PRICE"}</strong>
          <button className="market-heart" type="button" onClick={() => onSelect(product)} aria-label={`Quick view ${product.modelNumber}`}><ChevronRight size={18} /></button>
        </div>
      </div>
    </article>
  );
}

function CategoryOptions({
  categories,
  selectedCategory,
  onSelect,
}: {
  categories: Array<{ id: number; name: string; slug: string; productCount: number }>;
  selectedCategory?: string;
  onSelect: (slug?: string) => void;
}) {
  const totalProducts = categories.reduce((total, category) => total + category.productCount, 0);

  return (
    <div className="market-category-options">
      <button className={!selectedCategory ? "is-active" : ""} type="button" onClick={() => onSelect(undefined)}>
        <span>All products</span><small>{totalProducts}</small>
      </button>
      {categories.map(category => (
        <button className={selectedCategory === category.slug ? "is-active" : ""} type="button" key={category.id} onClick={() => onSelect(category.slug)}>
          <span>{category.name}</span><small>{category.productCount}</small>
        </button>
      ))}
    </div>
  );
}

export default function Home() {
  const [, setLocation] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeProduct, setActiveProduct] = useState<CatalogueProduct | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [language, setLanguage] = useState<"en" | "ml">("en");
  const [shareNotice, setShareNotice] = useState<string | null>(null);
  const [tvOn, setTvOn] = useState(false);
  const [bulbGlow, setBulbGlow] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const productInput = useMemo(() => (selectedCategory ? { categorySlug: selectedCategory } : {}), [selectedCategory]);
  const catalogueQueryOptions = { staleTime: 60_000, gcTime: 300_000, retry: 1 } as const;
  const { data: categories = [] } = trpc.catalogue.categories.useQuery(undefined, catalogueQueryOptions);
  const { data: products = [], isLoading, isError } = trpc.catalogue.products.useQuery(productInput, catalogueQueryOptions);
  const visibleProducts = useMemo(() => products.filter(product => matchesCatalogueSearch(product, searchTerm)), [products, searchTerm]);
  const activeCategoryName = categories.find(category => category.slug === selectedCategory)?.name ?? "All GTRON products";
  const labels = getCatalogueLabels(language);

  useEffect(() => {
    const model = new URLSearchParams(window.location.search).get("model");
    if (!model || activeProduct || !products.length) return;
    const match = products.find(product => product.modelNumber.toLowerCase() === model.toLowerCase());
    if (match) setActiveProduct(match);
  }, [activeProduct, products]);

  useEffect(() => {
    if (!activeProduct) return;
    const url = new URL(window.location.href);
    url.searchParams.set("model", activeProduct.modelNumber);
    window.history.replaceState({}, "", url);
  }, [activeProduct]);

  const shareProduct = async (product: CatalogueProduct) => {
    const url = buildProductShareUrl(window.location.href, product.modelNumber);
    const shareData = { title: `${product.title} · ${product.modelNumber}`, text: product.description, url };
    try {
      if (navigator.share) { await navigator.share(shareData); setShareNotice(labels.shared); }
      else { await navigator.clipboard.writeText(url.toString()); setShareNotice(labels.copied); }
    } catch { /* User cancelled the native share sheet. */ }
    window.setTimeout(() => setShareNotice(null), 2200);
  };

  const enquiryUrl = (product: CatalogueProduct) => {
    return buildWhatsAppEnquiryUrl(product);
  };

  const closeProduct = () => {
    setActiveProduct(null);
    window.history.replaceState({}, "", clearProductModelUrl(window.location.href));
  };

  const toggleHeroTv = () => {
    setTvOn(true);
    window.setTimeout(() => setTvOn(false), HERO_TV_BLINK_DURATION_MS);
  };

  const toggleHeroBulb = () => {
    setBulbGlow(true);
    window.setTimeout(() => setBulbGlow(false), HERO_BULB_GLOW_DURATION_MS);
    toggleTheme?.();
  };

  const selectCategory = (slug?: string) => {
    setSelectedCategory(slug);
    setFiltersOpen(false);
    setMenuOpen(false);
  };

  return (
    <main className={`market-shell ${theme === "dark" ? "market-theme-dark" : ""}`}>
      <header className="market-header">
        <div className="market-header-inner">
          <button className="market-icon-button market-menu-button" type="button" aria-label="Open catalogue menu" onClick={() => setMenuOpen(true)}><Menu size={22} /></button>
          <a className="market-brand" href="#home" aria-label="GTRON marketplace home"><img src={assets.logo} alt="GTRON" /><span>MARKET</span></a>
          <div className="market-header-search">
            <Search size={18} />
            <input value={searchTerm} onChange={event => setSearchTerm(event.target.value)} placeholder="Try “1000W mixer” or “steel jar grinder”" aria-label="Search the GTRON catalogue" />
            {searchTerm ? <button type="button" onClick={() => setSearchTerm("")} aria-label="Clear search"><X size={16} /></button> : null}
          </div>
          <nav className="market-desktop-nav" aria-label="Primary navigation">
            <button type="button" onClick={() => scrollToSection("catalogue")}>{labels.catalogue}</button>
            <button type="button" onClick={() => scrollToSection("about")}>{labels.about}</button>
            <button type="button" onClick={() => scrollToSection("support")}>{labels.service}</button>
            <button type="button" onClick={() => setLocation("/admin-login")}>{labels.admin}</button>
            <button type="button" className="market-language-button" onClick={() => setLanguage(value => value === "en" ? "ml" : "en")} aria-label="Switch language"><Globe2 size={15} /> {language === "en" ? "ML" : "EN"}</button>
          </nav>
          <button className="market-icon-button market-search-mobile" type="button" aria-label="Focus product search" onClick={() => scrollToSection("catalogue")}><Search size={22} /></button>
        </div>
      </header>

      <section className="market-hero" id="home">
        <img className="market-hero-image" src={assets.hero} alt="GTRON home technology kitchen and living room" loading="eager" fetchPriority="high" decoding="async" />
        <div className="market-hero-overlay" />
        <div className="market-kitchen-light" aria-hidden="true" />
        <img className="market-wall-logo" src={assets.logo} alt="GTRON wall logo" />
        <button type="button" className={`market-ceiling-bulb ${theme === "dark" ? "is-off" : "is-on"} ${bulbGlow ? "is-glow" : ""}`} onClick={toggleHeroBulb} aria-label={getBulbAriaLabel(theme)} aria-pressed={theme === "light"}>
          <img className="market-bulb-image" src="/manus-storage/gtron-edison-pendant_6b8649a7.png" alt="" aria-hidden="true" /><span className="market-interaction-hint market-bulb-hint">{HERO_BULB_HINT}</span>
        </button>
        <button type="button" className={`market-tv-hotspot ${tvOn ? "is-on" : ""}`} onClick={toggleHeroTv} aria-label="Turn on the GTRON television display" aria-pressed={tvOn}><span className="market-tv-screen"><img src={assets.mark} alt="" /></span><Tv size={18} /><span className="market-interaction-hint market-tv-hint">{HERO_TV_HINT}</span></button>
        <div className="market-hero-content">
          <p className="market-kicker"><span />GTRON HOME TECHNOLOGY</p>
          <h1>THE RIGHT<br /><em>HOME ESSENTIALS.</em></h1>
          <p className="market-hero-lead">Find practical GTRON appliances by category, model number, product description, and regional service support.</p>
          <div className="market-hero-actions">
            <button type="button" className="market-primary-button" onClick={() => scrollToSection("catalogue")}>{labels.browse} <ArrowRight size={18} /></button>
            <button type="button" className="market-text-button" onClick={() => scrollToSection("support")}>{labels.findService} <ChevronRight size={17} /></button>
          </div>
        </div>
        <div className="market-hero-card">
          <img src={assets.mark} alt="GTRON quality mark" />
          <div><span>GTRON STANDARD</span><strong>Designed in Japan.<br />Supported where you are.</strong></div>
        </div>
      </section>

      <section className="market-reassurance" aria-label="GTRON service assurances">
        <span>JAPANESE-INSPIRED DESIGN</span><b>✦</b><span>2–3 YEAR WARRANTY</span><b>✦</b><span>REGIONAL SERVICE NETWORK</span><b>✦</b><span>PRODUCT SUPPORT</span>
      </section>

      <section className="market-category-strip" aria-labelledby="categories-heading">
        <div className="market-section-heading compact"><div><p className="market-kicker">SHOP BY CATEGORY</p><h2 id="categories-heading">WHAT ARE YOU <em>LOOKING FOR?</em></h2></div><button type="button" onClick={() => setFiltersOpen(true)}>ALL CATEGORIES <SlidersHorizontal size={16} /></button></div>
        <div className="market-category-scroller">
          <button className={!selectedCategory ? "market-category-chip active" : "market-category-chip"} type="button" onClick={() => selectCategory(undefined)}>All products</button>
          {categories.map(category => <button className={selectedCategory === category.slug ? "market-category-chip active" : "market-category-chip"} type="button" onClick={() => selectCategory(category.slug)} key={category.id}>{category.name}</button>)}
        </div>
      </section>

      <section className="market-about" id="about" aria-labelledby="about-heading">
        <div><p className="market-kicker"><span />ABOUT GTRON</p><h2 id="about-heading">DESIGNED FOR<br /><em>EVERYDAY HOME LIFE.</em></h2></div>
        <div className="market-about-copy"><p>GTRON brings practical home appliances together with clear product information, category-led discovery, and a regional support network for customers across multiple markets.</p><button type="button" onClick={() => scrollToSection("catalogue")}>EXPLORE PRODUCTS <ArrowRight size={17} /></button></div>
      </section>

      <section className="market-catalogue" id="catalogue">
        <aside className="market-filter-panel" aria-label="Catalogue category filters">
          <div className="market-filter-heading"><span><SlidersHorizontal size={17} /> FILTER PRODUCTS</span><button type="button" onClick={() => selectCategory(undefined)}>RESET</button></div>
          <CategoryOptions categories={categories} selectedCategory={selectedCategory} onSelect={selectCategory} />
          <div className="market-filter-support"><p>NEED HELP CHOOSING?</p><strong>Talk to your regional GTRON service desk.</strong><button type="button" onClick={() => scrollToSection("support")}>VIEW SUPPORT <ArrowRight size={15} /></button></div>
        </aside>
        <div className="market-catalogue-content">
          <div className="market-catalogue-heading">
            <div><p className="market-kicker">CATALOGUE</p><h2>{activeCategoryName}<em>.</em></h2></div>
            <div className="market-result-summary"><span>{visibleProducts.length}</span> PRODUCT{visibleProducts.length === 1 ? "" : "S"}</div>
          </div>
          <div className="market-mobile-tools">
            <label><Search size={18} /><input value={searchTerm} onChange={event => setSearchTerm(event.target.value)} placeholder="Try “10kg washing machine”" /></label>
            <button type="button" onClick={() => setFiltersOpen(true)}><SlidersHorizontal size={18} /> FILTER</button>
          </div>
          <p className="mb-4 text-[11px] leading-relaxed text-[#79756f]">Search by model, category, power, capacity, material, feature, or product description.</p>
          {isLoading ? <div className="market-status"><PackageSearch size={22} /> Loading the GTRON catalogue…</div> : null}
          {isError ? <div className="market-status">The catalogue could not be loaded. Please try again.</div> : null}
          {!isLoading && !isError && visibleProducts.length ? <div className="market-products-grid">{visibleProducts.map(product => <ProductCard key={product.id} product={product} onSelect={setActiveProduct} />)}</div> : null}
          {!isLoading && !isError && !visibleProducts.length ? <div className="market-empty"><PackageSearch size={30} /><h3>No matching products</h3><p>Try another model number, a simpler keyword, or reset the category filter.</p><button type="button" onClick={() => { setSearchTerm(""); selectCategory(undefined); }}>RESET CATALOGUE</button></div> : null}
        </div>
      </section>

      <section className="market-support" id="support">
        <div className="market-support-intro"><div><p className="market-kicker">GTRON SERVICE NETWORK</p><h2>SUPPORT THAT<br /><em>STAYS CLOSE.</em></h2></div><p>Use the regional contact details below for product enquiries, after-sales service, and warranty coordination.</p></div>
        <div className="market-support-grid">{serviceLocations.map(location => <article key={location.region} className="market-support-card"><div><MapPin size={18} /><span>{location.region}</span></div><h3>{location.label}</h3><p>{location.address}</p>{location.phone ? <a href={`tel:${location.phone.replace(/[^+\d]/g, "")}`}><Phone size={15} /> {location.phone}</a> : null}</article>)}</div>
        <div className="market-japan-contact"><img src={assets.mark} alt="" /><div><span>MANUFACTURING CONTACT · JAPAN</span><a className="market-japan-map-link" href="https://www.google.com/maps/search/?api=1&query=Kadoma%2C+Osaka%2C+571-0050%2C+Japan" target="_blank" rel="noreferrer" aria-label="Open the GTRON manufacturing location in Kadoma, Osaka on Google Maps"><MapPin size={15} /><strong>Kadoma, 門真 · Osaka, Kadoma-shi 571-0050 · Japan</strong></a></div><a href="tel:+81229704268">+81 22 970 4268 <ArrowRight size={16} /></a></div>
      </section>

      <footer className="market-footer"><img src={assets.logo} alt="GTRON" /><p>Essential technologies for your home.</p><span>© 2026 GTRON INC.</span></footer>
      {shareNotice ? <div className="market-share-notice" role="status"><Copy size={14} /> {shareNotice}</div> : null}

      <nav className="market-mobile-nav" aria-label="Mobile navigation">
        <button type="button" onClick={() => scrollToSection("home")}><HomeIcon size={21} /><span>Home</span></button>
        <button type="button" onClick={() => scrollToSection("catalogue")}><Store size={21} /><span>Catalogue</span></button>
        <button type="button" onClick={() => setFiltersOpen(true)}><SlidersHorizontal size={21} /><span>Filter</span></button>
        <button type="button" onClick={() => scrollToSection("support")}><Phone size={21} /><span>Service</span></button>
        <button type="button" onClick={() => setMenuOpen(true)}><Menu size={21} /><span>Menu</span></button>
      </nav>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="market-sheet">
          <SheetHeader><SheetTitle>GTRON MARKET</SheetTitle><SheetDescription>Browse products and support by category.</SheetDescription></SheetHeader>
          <div className="market-sheet-links"><button type="button" onClick={() => { setMenuOpen(false); scrollToSection("home"); }}>HOME <ChevronRight size={17} /></button><button type="button" onClick={() => { setMenuOpen(false); scrollToSection("catalogue"); }}>CATALOGUE <ChevronRight size={17} /></button><button type="button" onClick={() => { setMenuOpen(false); scrollToSection("about"); }}>ABOUT GTRON <ChevronRight size={17} /></button><button type="button" onClick={() => { setMenuOpen(false); scrollToSection("support"); }}>SERVICE NETWORK <ChevronRight size={17} /></button><button type="button" onClick={() => { setMenuOpen(false); setLocation("/admin-login"); }}>ADMIN LOGIN <ChevronRight size={17} /></button></div>
          <div className="market-sheet-categories"><p>SHOP BY CATEGORY</p><CategoryOptions categories={categories} selectedCategory={selectedCategory} onSelect={selectCategory} /></div>
        </SheetContent>
      </Sheet>

      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent side="bottom" className="market-filter-sheet">
          <SheetHeader><SheetTitle>Filter the catalogue</SheetTitle><SheetDescription>Choose a product category or clear filters to show every available model.</SheetDescription></SheetHeader>
          <div className="market-sheet-search"><Search size={18} /><input value={searchTerm} onChange={event => setSearchTerm(event.target.value)} placeholder="Search model, feature, power or capacity" /></div>
          <CategoryOptions categories={categories} selectedCategory={selectedCategory} onSelect={selectCategory} />
        </SheetContent>
      </Sheet>

      <Dialog open={Boolean(activeProduct)} onOpenChange={open => { if (!open) closeProduct(); }}>
        <DialogContent className="market-product-dialog" showCloseButton={false} aria-describedby="market-product-detail-description">
          {activeProduct ? <><DialogHeader><div className="market-detail-heading"><div><p className="market-detail-category">{activeProduct.categoryName}</p><DialogTitle>{activeProduct.title}</DialogTitle><DialogDescription id="market-product-detail-description">Model {activeProduct.modelNumber}</DialogDescription></div><button type="button" className="market-detail-close" onClick={closeProduct} aria-label="Close product details"><X size={19} /></button></div></DialogHeader><div className="market-detail-layout"><div className="market-detail-image">{activeProduct.imageUrl ? <img src={activeProduct.imageUrl} alt={`${activeProduct.title} — ${activeProduct.modelNumber}`} /> : <span className="market-image-placeholder"><strong>G TRON</strong>{activeProduct.modelNumber}</span>}</div><div className="market-detail-copy"><p>{activeProduct.description}</p>{parseSpecifications(activeProduct.specifications).length ? <section className="border-t border-[var(--market-line)] py-4"><h3 className="mb-3 text-[10px] font-extrabold tracking-[.12em] text-[#e23a3f]">KEY SPECIFICATIONS</h3><ul className="grid gap-2 pl-5 text-xs leading-relaxed text-[#4f4c47]">{parseSpecifications(activeProduct.specifications).map(specification => <li key={specification}>{specification}</li>)}</ul></section> : <p className="border-t border-[var(--market-line)] py-4 text-xs italic">Detailed specifications can be confirmed with the regional GTRON service desk.</p>}<div><span>PRICE</span><strong>{activeProduct.price || "Price on request"}</strong></div><div className="market-detail-actions"><button type="button" onClick={() => void shareProduct(activeProduct)}><Share2 size={15} /> {labels.share}</button><a href={enquiryUrl(activeProduct)} target="_blank" rel="noreferrer"><MessageCircle size={15} /> {labels.enquire}</a></div><button type="button" onClick={() => { closeProduct(); scrollToSection("support"); }}>FIND REGIONAL SUPPORT <ArrowRight size={17} /></button></div></div></> : null}
        </DialogContent>
      </Dialog>

      <style>{`
        .market-shell{--market-red:#e23a3f;--market-ink:#131518;--market-paper:#f8f7f3;--market-line:#e4e1da;background:var(--market-paper);color:var(--market-ink);padding-bottom:0;overflow:hidden}.market-header{position:sticky;top:0;z-index:35;background:rgba(255,255,255,.96);backdrop-filter:blur(13px);border-bottom:1px solid var(--market-line)}.market-header-inner{height:76px;max-width:1420px;padding:0 clamp(17px,4vw,58px);margin:auto;display:grid;grid-template-columns:auto auto minmax(220px,1fr) auto auto;align-items:center;gap:20px}.market-icon-button{width:42px;height:42px;border:0;background:transparent;display:grid;place-items:center;color:var(--market-ink);cursor:pointer;border-radius:50%;transition:background .18s var(--ease-out),transform .18s var(--ease-out)}.market-icon-button:hover{background:#f2f0eb}.market-icon-button:active{transform:scale(.96)}.market-brand{display:flex;align-items:center;gap:6px;color:#fff;text-decoration:none}.market-brand img{width:83px;height:36px;object-fit:contain}.market-brand span{font-size:10px;letter-spacing:1.1px;background:var(--market-ink);padding:7px 9px 6px;border-radius:999px;font-weight:800}.market-header-search{max-width:570px;margin:auto;width:100%;border:1px solid var(--market-line);height:42px;background:#fbfaf8;display:flex;align-items:center;padding:0 13px;gap:9px;color:#77746f;border-radius:3px}.market-header-search input,.market-mobile-tools input,.market-sheet-search input{min-width:0;width:100%;border:0;outline:0;background:transparent;font-size:13px;color:var(--market-ink)}.market-header-search button{border:0;background:none;color:#6d6a66;display:grid;place-items:center;cursor:pointer}.market-desktop-nav{display:flex;align-items:center;gap:20px}.market-desktop-nav button,.market-desktop-nav a{font-size:11px;font-weight:800;letter-spacing:.75px;color:var(--market-ink);background:none;border:0;text-decoration:none;cursor:pointer;padding:8px 0}.market-desktop-nav a{color:var(--market-red)}.market-language-button{display:inline-flex!important;align-items:center;gap:4px;color:var(--market-red)!important}.market-search-mobile{display:none}.market-hero{min-height:535px;position:relative;color:#fff;isolation:isolate;display:flex;align-items:center}.market-hero-image,.market-hero-overlay{position:absolute;inset:0;z-index:-2}.market-hero-image{width:100%;height:100%;display:block;object-fit:cover;object-position:center}.market-hero-overlay{z-index:-1;background:linear-gradient(90deg,rgba(9,11,13,.95) 0%,rgba(9,11,13,.82) 42%,rgba(9,11,13,.18) 100%)}.market-hero-content{max-width:1420px;margin:0 auto;width:100%;padding:76px clamp(22px,10vw,150px)}.market-kicker{display:flex;align-items:center;gap:9px;margin:0 0 14px;font-size:10px;letter-spacing:1.5px;font-weight:800;color:inherit}.market-kicker span{width:24px;height:2px;background:var(--market-red)}.market-hero h1,.market-section-heading h2,.market-catalogue-heading h2,.market-support h2{font-family:"Barlow Condensed",sans-serif;margin:0;font-weight:700;line-height:.85;letter-spacing:-1.8px}.market-hero h1{font-size:clamp(58px,7.8vw,116px);max-width:650px}.market-hero h1 em,.market-section-heading h2 em,.market-catalogue-heading h2 em,.market-support h2 em{font-style:normal;color:var(--market-red)}.market-hero-lead{max-width:448px;color:#e9e6e1;font-size:16px;line-height:1.65;margin:24px 0 30px}.market-hero-actions{display:flex;align-items:center;gap:20px}.market-primary-button{display:inline-flex;gap:18px;align-items:center;background:#fff;color:var(--market-ink);border:0;padding:15px 18px;font-size:11px;font-weight:800;letter-spacing:1px;cursor:pointer;transition:transform .18s var(--ease-out)}.market-primary-button:hover{transform:translateY(-2px)}.market-primary-button:active{transform:scale(.97)}.market-text-button{display:inline-flex;align-items:center;gap:3px;color:#fff;background:none;border:0;font-size:11px;font-weight:800;letter-spacing:1px;cursor:pointer}.market-hero-card{position:absolute;right:clamp(22px,7vw,105px);bottom:35px;display:flex;align-items:center;gap:14px;padding:14px 17px;background:rgba(255,255,255,.94);color:var(--market-ink);width:278px;border-left:3px solid var(--market-red)}.market-hero-card img{width:31px;height:31px;object-fit:contain}.market-hero-card span,.market-hero-card strong{display:block}.market-hero-card span{font-size:9px;letter-spacing:1.1px;font-weight:800;color:var(--market-red);margin-bottom:4px}.market-hero-card strong{font-size:12px;line-height:1.35}.market-reassurance{background:var(--market-red);color:#fff;min-height:35px;display:flex;gap:20px;align-items:center;justify-content:center;white-space:nowrap;overflow:hidden;font-size:9px;font-weight:800;letter-spacing:1.35px;padding:0 20px}.market-reassurance b{opacity:.7}.market-category-strip{max-width:1420px;margin:auto;padding:68px clamp(17px,4vw,58px) 48px;border-bottom:1px solid var(--market-line)}.market-section-heading{display:flex;align-items:end;justify-content:space-between;gap:25px;margin-bottom:27px}.market-section-heading h2{font-size:clamp(34px,4vw,59px)}.market-section-heading.compact>button{display:flex;align-items:center;gap:9px;background:none;border:0;color:var(--market-ink);font-size:10px;font-weight:800;letter-spacing:1px;cursor:pointer;padding:10px 0}.market-category-scroller{display:flex;gap:10px;overflow-x:auto;padding-bottom:8px;scrollbar-width:none}.market-category-scroller::-webkit-scrollbar{display:none}.market-category-chip{position:relative;white-space:nowrap;border:1px solid var(--market-line);background:#fff;padding:11px 15px;margin-right:5px;font-size:11px;font-weight:700;color:#444;cursor:pointer;border-radius:2px;transition:background .18s var(--ease-out),border .18s var(--ease-out),color .18s var(--ease-out)}.market-category-chip:not(:last-child)::after{content:"";position:absolute;right:-8px;top:7px;width:1px;height:20px;background:var(--market-line)}.market-category-chip:hover,.market-category-chip.active{background:var(--market-ink);border-color:var(--market-ink);color:#fff}.market-catalogue{max-width:1420px;margin:auto;padding:42px clamp(17px,4vw,58px) 88px;display:grid;grid-template-columns:245px minmax(0,1fr);gap:36px}.market-filter-panel{align-self:start;border-top:2px solid var(--market-ink);border-bottom:1px solid var(--market-line);padding:16px 0 22px}.market-filter-heading{display:flex;justify-content:space-between;align-items:center;font-size:10px;font-weight:800;letter-spacing:1px;margin-bottom:15px}.market-filter-heading span{display:flex;align-items:center;gap:7px}.market-filter-heading button{border:0;background:none;color:var(--market-red);font-size:9px;font-weight:800;cursor:pointer}.market-category-options{display:grid;border-top:1px solid var(--market-line)}.market-category-options>button{display:flex;justify-content:space-between;align-items:center;border:0;border-bottom:1px solid var(--market-line);background:transparent;padding:11px 1px;text-align:left;font-size:12px;color:#4a4844;cursor:pointer}.market-category-options>button:hover,.market-category-options>button.is-active{color:var(--market-red);font-weight:800}.market-category-options small{color:#99958f;font-size:10px}.market-filter-support{padding:22px 0 2px}.market-filter-support p{font-size:9px;font-weight:800;letter-spacing:1.1px;color:var(--market-red);margin:0 0 6px}.market-filter-support strong{display:block;font-size:14px;line-height:1.4}.market-filter-support button{margin-top:13px;display:flex;gap:5px;align-items:center;border:0;background:none;padding:0;font-size:10px;font-weight:800;letter-spacing:.8px;cursor:pointer}.market-catalogue-heading{display:flex;justify-content:space-between;align-items:end;gap:15px;margin-bottom:24px}.market-catalogue-heading h2{font-size:clamp(36px,4vw,62px);text-transform:uppercase}.market-result-summary{border:1px solid var(--market-line);padding:10px 12px;font-size:10px;font-weight:800;letter-spacing:1px;white-space:nowrap}.market-result-summary span{color:var(--market-red);font-size:16px;margin-right:4px}.market-mobile-tools{display:none}.market-products-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.market-product-card{background:#fff;border:1px solid var(--market-line);min-width:0;display:flex;flex-direction:column;transition:box-shadow .22s var(--ease-out),transform .22s var(--ease-out)}.market-product-card:hover{box-shadow:0 12px 28px rgba(17,19,22,.1);transform:translateY(-3px)}.market-product-image{height:210px;width:100%;background:#f5f2ec;border:0;border-bottom:1px solid var(--market-line);position:relative;overflow:hidden;cursor:pointer;padding:0;display:grid;place-items:center}.market-product-image img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply;transition:transform .25s var(--ease-out)}.market-product-card:hover .market-product-image img{transform:scale(1.045)}.market-product-tag{position:absolute;top:9px;left:9px;z-index:1;background:#fff;padding:5px 7px;color:#5a5751;font-size:8px;letter-spacing:.7px;font-weight:800;text-transform:uppercase;max-width:74%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.market-view-product{position:absolute;bottom:9px;right:9px;background:var(--market-ink);color:#fff;padding:7px 8px;display:flex;align-items:center;gap:5px;font-size:8px;letter-spacing:.7px;font-weight:800;opacity:0;transform:translateY(4px);transition:opacity .18s var(--ease-out),transform .18s var(--ease-out)}.market-product-card:hover .market-view-product{opacity:1;transform:translateY(0)}.market-image-placeholder,.market-image-fallback{width:100%;height:100%;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:6px;color:#77736c;font-size:11px;background:linear-gradient(135deg,#edeae3,#f9f7f1)}.market-image-fallback{display:none}.image-load-failed .market-image-fallback{display:flex}.market-image-placeholder strong{font-family:"Barlow Condensed",sans-serif;letter-spacing:1px;font-size:20px;color:var(--market-red)}.market-product-copy{padding:13px 13px 12px;display:flex;flex-direction:column;min-height:156px}.market-model{font-size:9px;letter-spacing:1px;color:var(--market-red);font-weight:800;margin:0 0 5px}.market-product-copy h3{font-size:13px;line-height:1.22;margin:0;color:var(--market-ink);min-height:32px}.market-description{font-size:11px;line-height:1.42;color:#706d67;margin:8px 0 12px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.market-product-footer{margin-top:auto;display:flex;justify-content:space-between;align-items:center;gap:8px}.market-product-footer strong{font-family:"Barlow Condensed",sans-serif;font-size:17px;letter-spacing:.2px}.market-heart{width:29px;height:29px;border-radius:50%;border:1px solid var(--market-line);background:#fff;display:grid;place-items:center;color:var(--market-ink);cursor:pointer}.market-status,.market-empty{min-height:280px;border:1px dashed var(--market-line);background:#fff;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:9px;color:#6f6b65;font-size:13px}.market-empty h3{margin:0;color:var(--market-ink)}.market-empty p{margin:0;max-width:330px;text-align:center;line-height:1.55}.market-empty button{background:var(--market-ink);color:#fff;border:0;padding:11px 13px;font-size:10px;font-weight:800;letter-spacing:1px;cursor:pointer;margin-top:6px}.market-support{background:var(--market-ink);color:#fff;padding:76px max(17px,calc((100vw - 1304px)/2)) 80px}.market-support-intro{display:flex;justify-content:space-between;align-items:end;gap:45px;margin-bottom:32px}.market-support h2{font-size:clamp(41px,5.2vw,75px)}.market-support-intro>p{max-width:365px;color:#bdbbb7;line-height:1.6;font-size:14px;margin:0}.market-support-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;background:#3a3d42;border:1px solid #3a3d42}.market-support-card{background:#1a1c20;padding:21px;min-height:172px}.market-support-card>div{display:flex;gap:8px;align-items:center;color:#e23a3f;font-size:9px;letter-spacing:1.1px;font-weight:800}.market-support-card h3{font-size:16px;margin:22px 0 7px}.market-support-card p{font-size:12px;line-height:1.45;color:#bdbbb7;margin:0 0 14px}.market-support-card a{display:inline-flex;align-items:center;gap:6px;color:#fff;font-size:12px;text-decoration:none}.market-japan-contact{margin-top:22px;background:#f8f7f3;color:var(--market-ink);padding:17px 20px;display:grid;grid-template-columns:auto 1fr auto;gap:15px;align-items:center}.market-japan-contact img{width:37px;height:37px;object-fit:contain}.market-japan-contact span,.market-japan-contact strong{display:block}.market-japan-contact span{font-size:9px;letter-spacing:1px;font-weight:800;color:var(--market-red);margin-bottom:4px}.market-japan-contact strong{font-size:13px}.market-japan-contact a{display:flex;align-items:center;gap:6px;color:var(--market-ink);font-size:12px;font-weight:800;text-decoration:none;white-space:nowrap}.market-detail-actions{display:flex;flex-wrap:wrap;gap:9px;margin:16px 0}.market-detail-actions button,.market-detail-actions a{display:inline-flex;align-items:center;justify-content:center;gap:7px;border:1px solid var(--market-line);background:#fff;color:var(--market-ink);padding:10px 12px;font-size:10px;font-weight:800;text-decoration:none;cursor:pointer}.market-detail-actions a{background:#1e8e3e;color:#fff;border-color:#1e8e3e}.market-share-notice{position:fixed;right:18px;bottom:84px;z-index:80;display:flex;align-items:center;gap:7px;background:var(--market-ink);color:#fff;padding:11px 14px;box-shadow:0 10px 25px rgba(0,0,0,.2);font-size:11px;font-weight:700}.market-footer{background:#0c0e10;color:#aba9a3;padding:25px max(17px,calc((100vw - 1304px)/2));display:flex;justify-content:space-between;align-items:center;gap:18px;font-size:10px;letter-spacing:.7px}.market-footer img{width:76px;height:29px;object-fit:contain}.market-footer p{margin:0}.market-mobile-nav{display:none}.market-sheet{background:#fbfaf7!important;color:var(--market-ink);padding:18px!important}.market-sheet [data-slot=sheet-header]{padding:6px 0 16px;border-bottom:1px solid var(--market-line)}.market-sheet-links{display:grid;margin:16px 0}.market-sheet-links button,.market-sheet-links a{border:0;border-bottom:1px solid var(--market-line);background:transparent;padding:13px 0;color:var(--market-ink);font-size:11px;font-weight:800;letter-spacing:1px;display:flex;align-items:center;justify-content:space-between;text-decoration:none;cursor:pointer}.market-sheet-categories{margin-top:10px}.market-sheet-categories>p{font-size:9px;font-weight:800;letter-spacing:1px;color:var(--market-red)}.market-filter-sheet{background:#fbfaf7!important;color:var(--market-ink);padding:20px!important;border-radius:18px 18px 0 0}.market-filter-sheet [data-slot=sheet-header]{padding:0 0 14px}.market-sheet-search{border:1px solid var(--market-line);padding:10px 11px;display:flex;gap:8px;align-items:center;margin-bottom:13px}.market-product-dialog{max-width:850px!important;background:#fbfaf7!important;color:var(--market-ink)!important;padding:28px!important}.market-detail-category{font-size:10px;letter-spacing:1px;color:var(--market-red);font-weight:800;margin:0 0 6px}.market-product-dialog [data-slot=dialog-title]{font-family:"Barlow Condensed",sans-serif;font-size:38px;line-height:.95}.market-detail-layout{display:grid;grid-template-columns:1.04fr .96fr;gap:26px;margin-top:14px}.market-detail-image{min-height:340px;background:#f0ede7;display:grid;place-items:center}.market-detail-image img{width:100%;height:100%;max-height:410px;object-fit:contain;mix-blend-mode:multiply}.market-detail-copy{padding:8px 0}.market-detail-copy>p{font-size:15px;line-height:1.65;color:#5f5c57;margin:0 0 24px}.market-detail-copy>div{border-top:1px solid var(--market-line);border-bottom:1px solid var(--market-line);padding:15px 0;display:flex;justify-content:space-between;align-items:center;margin-bottom:22px}.market-detail-copy>div span{font-size:10px;letter-spacing:1px;font-weight:800}.market-detail-copy>div strong{font-family:"Barlow Condensed",sans-serif;font-size:25px}.market-detail-copy button{border:0;background:var(--market-ink);color:#fff;padding:13px 14px;display:flex;align-items:center;gap:9px;font-size:10px;letter-spacing:1px;font-weight:800;cursor:pointer}
        .market-kitchen-light{position:absolute;z-index:0;right:24%;top:22%;width:105px;height:105px;border-radius:50%;background:radial-gradient(circle,rgba(255,236,158,.45),rgba(255,210,80,.12) 38%,transparent 72%);filter:blur(5px);opacity:.78;animation:market-light-shimmer 2.8s ease-in-out infinite}.market-wall-logo{position:absolute;z-index:1;right:20%;top:27%;width:clamp(72px,8vw,126px);height:auto;object-fit:contain;opacity:.82;filter:drop-shadow(0 5px 10px rgba(0,0,0,.45))}.market-ceiling-bulb{position:absolute;z-index:4;right:9%;top:-8px;width:118px;height:178px;border:0;background:transparent;color:#ffe8a5;cursor:pointer;display:flex;align-items:flex-start;justify-content:center;padding:0}.market-bulb-image{display:block;width:78px;height:150px;object-fit:contain;object-position:top center;filter:drop-shadow(0 0 8px rgba(255,218,110,.5));transition:filter .2s var(--ease-out),transform .2s var(--ease-out),opacity .2s var(--ease-out)}.market-ceiling-bulb:hover .market-bulb-image{transform:translateY(2px)}.market-ceiling-bulb.is-glow .market-bulb-image{animation:market-bulb-tap-glow .52s var(--ease-out)}@keyframes market-bulb-tap-glow{0%{filter:drop-shadow(0 0 7px rgba(255,218,110,.45));transform:scale(1)}45%{filter:drop-shadow(0 0 24px rgba(255,218,110,1));transform:scale(1.13)}100%{filter:drop-shadow(0 0 10px rgba(255,218,110,.78));transform:scale(1)}}.market-interaction-hint{position:absolute;pointer-events:none;white-space:nowrap;background:rgba(10,12,15,.9);color:#fff;border:1px solid rgba(255,255,255,.24);padding:6px 8px;font-size:9px;letter-spacing:.35px;font-weight:800;opacity:0;transform:translateY(4px);transition:opacity .18s var(--ease-out),transform .18s var(--ease-out);box-shadow:0 6px 16px rgba(0,0,0,.22)}.market-ceiling-bulb .market-interaction-hint{right:52px;top:54px}.market-tv-hotspot .market-interaction-hint{right:70px;top:12px}.market-ceiling-bulb:hover .market-interaction-hint,.market-ceiling-bulb:focus-visible .market-interaction-hint,.market-tv-hotspot:hover .market-interaction-hint,.market-tv-hotspot:focus-visible .market-interaction-hint,.market-tv-hotspot.is-on .market-interaction-hint{opacity:1;transform:translateY(0)}.market-ceiling-bulb.is-off{color:#777b83}.market-ceiling-bulb.is-off .market-bulb-image{filter:grayscale(.35) brightness(.58) drop-shadow(0 0 2px rgba(255,255,255,.12));opacity:.86}.market-tv-hotspot{position:absolute;z-index:3;right:7%;bottom:22%;width:72px;height:66px;border:0;background:transparent;color:rgba(255,255,255,.7);cursor:pointer;display:grid;place-items:center}.market-tv-screen{position:absolute;inset:3px 1px 16px;border:2px solid rgba(255,255,255,.45);background:rgba(5,8,12,.72);display:grid;place-items:center;overflow:hidden}.market-tv-screen img{width:34px;opacity:0;transform:scale(.88)}.market-tv-hotspot.is-on .market-tv-screen{background:#0d1015;box-shadow:0 0 22px rgba(226,58,63,.55)}.market-tv-hotspot.is-on .market-tv-screen img{animation:market-tv-blink .52s steps(2,end) 3}.market-tv-hotspot svg{position:absolute;bottom:0}.market-detail-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:18px}.market-detail-close{width:40px!important;height:40px!important;display:grid!important;place-items:center;padding:0!important;border:1px solid var(--market-line)!important;background:#fff!important;color:var(--market-ink)!important;border-radius:50%;flex:0 0 auto}.market-detail-close:hover{background:#f1eee8!important}.market-theme-dark{--market-paper:#101214;--market-ink:#f2efe8;--market-line:#34383d;background:#101214;color:#f2efe8}.market-theme-dark .market-header{background:rgba(16,18,20,.94)}.market-theme-dark .market-header-search,.market-theme-dark .market-category-chip,.market-theme-dark .market-product-card,.market-theme-dark .market-status,.market-theme-dark .market-empty,.market-theme-dark .market-japan-contact,.market-theme-dark .market-product-dialog,.market-theme-dark .market-sheet,.market-theme-dark .market-filter-sheet{background:#171a1e!important;color:#f2efe8}.market-theme-dark .market-category-chip,.market-theme-dark .market-product-card,.market-theme-dark .market-detail-image{border-color:#34383d}.market-theme-dark .market-description,.market-theme-dark .market-detail-copy>p,.market-theme-dark .market-header-search input,.market-theme-dark .market-mobile-tools input,.market-theme-dark .market-sheet-search input{color:#c4c0b8}.market-theme-dark .market-detail-actions button,.market-theme-dark .market-detail-close{background:#20242a!important;color:#f2efe8!important;border-color:#41464e!important}.market-theme-dark .market-product-image,.market-theme-dark .market-detail-image{background:#25282c}.market-theme-dark .market-product-image img,.market-theme-dark .market-detail-image img{mix-blend-mode:screen}.market-theme-dark .market-wall-logo{opacity:.56}.market-theme-dark .market-kitchen-light{opacity:.28}.market-theme-dark .market-product-copy h3,.market-theme-dark .market-section-heading.compact>button,.market-theme-dark .market-filter-heading,.market-theme-dark .market-filter-support strong,.market-theme-dark .market-catalogue-heading h2,.market-theme-dark .market-product-footer strong,.market-theme-dark .market-detail-copy>div strong{color:#f2efe8}@keyframes market-light-shimmer{0%,100%{opacity:.48;transform:scale(.9)}50%{opacity:.9;transform:scale(1.12)}}@keyframes market-tv-blink{0%,100%{opacity:0;transform:scale(.82)}22%,58%{opacity:1;transform:scale(1)}38%,78%{opacity:.15;transform:scale(.9)}}@media (prefers-reduced-motion:reduce){.market-kitchen-light,.market-tv-hotspot.is-on .market-tv-screen img,.market-ceiling-bulb.is-glow .market-bulb-image{animation:none!important}.market-kitchen-light{opacity:.62}.market-tv-hotspot.is-on .market-tv-screen img{opacity:1;transform:none}}@media (max-width:1060px){.market-tv-hotspot{display:none}.market-products-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.market-header-inner{grid-template-columns:auto auto minmax(160px,1fr) auto;gap:13px}.market-desktop-nav{gap:13px}.market-desktop-nav a{display:none}.market-hero-card{display:none}.market-catalogue{grid-template-columns:210px minmax(0,1fr);gap:24px}.market-support-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media (max-width:760px){.market-shell{padding-bottom:73px}.market-header-inner{height:62px;padding:0 13px;grid-template-columns:auto 1fr auto;gap:9px}.market-brand{justify-self:center}.market-brand img{width:71px;height:31px}.market-brand span{font-size:8px;padding:5px 6px}.market-header-search,.market-desktop-nav{display:none}.market-search-mobile{display:grid}.market-hero{min-height:560px}.market-hero-image{background-position:63% center}.market-hero-overlay{background:linear-gradient(90deg,rgba(9,11,13,.93),rgba(9,11,13,.7) 75%,rgba(9,11,13,.25))}.market-hero-content{padding:69px 24px 60px}.market-hero h1{font-size:61px;letter-spacing:-1px}.market-hero-lead{font-size:14px;max-width:330px}.market-hero-actions{align-items:start;flex-direction:column;gap:16px}.market-primary-button{font-size:10px;padding:14px}.market-reassurance{justify-content:flex-start;font-size:8px;gap:14px}.market-category-strip{padding:44px 17px 20px}.market-section-heading{align-items:start;margin-bottom:18px}.market-section-heading h2{font-size:37px}.market-section-heading.compact>button{font-size:9px;white-space:nowrap}.market-catalogue{display:block;padding:26px 13px 50px}.market-filter-panel{display:none}.market-catalogue-heading{padding:0 4px;margin-bottom:17px}.market-catalogue-heading h2{font-size:39px}.market-result-summary{font-size:8px;padding:8px}.market-result-summary span{font-size:14px}.market-mobile-tools{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin-bottom:14px}.market-mobile-tools label{display:flex;align-items:center;gap:8px;border:1px solid var(--market-line);background:#fff;padding:0 10px;height:40px}.market-mobile-tools button{display:flex;align-items:center;gap:6px;background:var(--market-ink);color:#fff;border:0;padding:0 11px;font-size:9px;letter-spacing:.7px;font-weight:800}.market-products-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.market-product-image{height:159px}.market-product-copy{padding:10px;min-height:151px}.market-product-copy h3{font-size:12px}.market-description{font-size:10px;margin:6px 0 9px}.market-product-footer strong{font-size:15px}.market-view-product{display:none}.market-support{padding:52px 17px}.market-support-intro{display:block;margin-bottom:23px}.market-support h2{font-size:49px}.market-support-intro>p{font-size:13px;margin-top:18px}.market-support-grid{grid-template-columns:1fr}.market-support-card{min-height:148px;padding:18px}.market-japan-contact{grid-template-columns:auto 1fr;padding:15px}.market-japan-contact a{grid-column:1/-1;padding-top:6px}.market-japan-contact strong{font-size:12px;line-height:1.4}.market-footer{padding:23px 17px;display:grid;grid-template-columns:auto 1fr;gap:8px}.market-footer span{grid-column:1/-1;font-size:9px}.market-mobile-nav{position:fixed;bottom:0;left:0;right:0;z-index:40;height:69px;background:rgba(255,255,255,.97);backdrop-filter:blur(13px);border-top:1px solid var(--market-line);display:grid;grid-template-columns:repeat(5,1fr);padding:7px 4px env(safe-area-inset-bottom)}.market-mobile-nav button{border:0;background:transparent;display:flex;align-items:center;justify-content:center;gap:3px;flex-direction:column;color:#56534f;font-size:8px;font-weight:800;cursor:pointer}.market-mobile-nav button:nth-child(2){color:var(--market-red)}.market-mobile-nav span{line-height:1}.market-detail-layout{grid-template-columns:1fr;gap:16px}.market-detail-image{min-height:235px}.market-product-dialog{width:calc(100vw - 24px)!important;max-height:88vh;overflow:auto;padding:24px 17px!important}.market-product-dialog [data-slot=dialog-title]{font-size:31px}.market-detail-copy>p{font-size:14px}.market-filter-sheet .market-category-options{max-height:280px;overflow:auto}.market-sheet{width:88%!important}.market-status,.market-empty{min-height:240px}}
        @media (max-width:380px){.market-hero h1{font-size:53px}.market-products-grid{gap:7px}.market-product-image{height:145px}.market-category-chip{padding:9px 11px;font-size:10px}.market-section-heading h2{font-size:33px}}
        .market-brand img{width:142px;height:52px;object-fit:contain}.market-hero-image{animation:market-hero-drift 16s ease-in-out infinite alternate;transform-origin:center}.market-about{max-width:1304px;margin:auto;padding:72px max(17px,calc((100vw - 1304px)/2));display:grid;grid-template-columns:1.1fr .9fr;gap:40px;align-items:end;border-bottom:1px solid var(--market-line)}.market-about h2{font-family:"Barlow Condensed",sans-serif;font-size:clamp(42px,5vw,74px);line-height:.88;letter-spacing:-1.8px;margin:0}.market-about h2 em{font-style:normal;color:var(--market-red)}.market-about-copy{max-width:390px}.market-about-copy p{font-size:15px;line-height:1.65;color:#65615b;margin:0 0 22px}.market-about-copy button{display:inline-flex;align-items:center;gap:10px;border:0;background:var(--market-ink);color:#fff;padding:13px 15px;font-size:10px;font-weight:800;letter-spacing:1px;cursor:pointer}.market-japan-contact .market-japan-map-link{width:max-content;max-width:100%;white-space:normal;border-bottom:1px solid transparent;transition:border-color .18s var(--ease-out),color .18s var(--ease-out)}.market-japan-contact .market-japan-map-link:hover,.market-japan-contact .market-japan-map-link:focus-visible{color:var(--market-red);border-bottom-color:currentColor}.market-japan-map-link svg{flex:0 0 auto;color:var(--market-red)}@keyframes market-hero-drift{0%{transform:scale(1);background-position:50% 50%}100%{transform:scale(1.06);background-position:54% 46%}}@media (prefers-reduced-motion:reduce){.market-hero-image{animation:none}}@media (min-width:761px){.market-wall-logo{right:auto;left:40%;top:14%;width:clamp(82px,7vw,112px)}}@media (max-width:760px){.market-brand img{width:112px;height:44px}.market-ceiling-bulb{right:4%;top:-5px;width:96px;height:150px}.market-bulb-image{width:64px;height:126px}.market-ceiling-bulb .market-interaction-hint{right:44px;top:46px}.market-about{grid-template-columns:1fr;gap:25px;padding-top:54px;padding-bottom:54px}.market-japan-contact{grid-template-columns:auto 1fr}.market-japan-contact>a:last-child{grid-column:2}.market-japan-contact .market-japan-map-link{font-size:11px}}
        /* UI/UX refinement: clearer hierarchy, touch feedback, and keyboard visibility. */
        .market-shell{scroll-padding-top:96px}.market-shell :is(button,a,input):focus-visible{outline:3px solid #f26a63;outline-offset:3px;box-shadow:0 0 0 5px rgba(226,58,63,.18)}.market-header-search{transition:border-color .2s var(--ease-out),box-shadow .2s var(--ease-out),background .2s var(--ease-out)}.market-header-search:focus-within{border-color:var(--market-red);background:#fff;box-shadow:0 6px 18px rgba(21,21,21,.08)}.market-desktop-nav button{min-height:44px}.market-hero-content{position:relative;z-index:2}.market-hero-content::before{content:"";position:absolute;left:clamp(14px,5vw,74px);top:63px;bottom:62px;width:1px;background:linear-gradient(180deg,rgba(226,58,63,.9),rgba(226,58,63,0));opacity:.7}.market-hero-content>*{position:relative}.market-hero .market-kicker,.market-hero h1,.market-hero-lead,.market-hero-actions{margin-left:clamp(18px,2.2vw,34px)}.market-hero-actions{flex-wrap:wrap}.market-primary-button,.market-text-button,.market-about-copy button,.market-empty button,.market-detail-actions button,.market-detail-actions a{min-height:44px}.market-text-button{padding:10px 3px}.market-interaction-hint{opacity:0;pointer-events:none;transition:opacity .18s var(--ease-out),transform .18s var(--ease-out);transform:translateY(3px)}.market-ceiling-bulb:hover .market-interaction-hint,.market-ceiling-bulb:focus-visible .market-interaction-hint,.market-tv-hotspot:hover .market-interaction-hint,.market-tv-hotspot:focus-visible .market-interaction-hint{opacity:1;transform:translateY(0)}.market-category-scroller{scroll-snap-type:x proximity;padding:3px 1px 10px}.market-category-chip{min-height:44px;scroll-snap-align:start;box-shadow:0 1px 0 rgba(19,21,24,.03)}.market-category-chip:hover,.market-category-chip.active{box-shadow:0 7px 14px rgba(19,21,24,.13)}.market-catalogue{gap:42px}.market-filter-panel{position:sticky;top:100px}.market-catalogue-heading{padding-bottom:15px;border-bottom:1px solid var(--market-line)}.market-result-summary{background:#fff;border-left:3px solid var(--market-red);box-shadow:0 4px 12px rgba(19,21,24,.04)}.market-products-grid{gap:18px}.market-product-card{border-radius:8px;overflow:hidden;box-shadow:0 2px 0 rgba(19,21,24,.025)}.market-product-card:focus-within{border-color:var(--market-red);box-shadow:0 12px 28px rgba(17,19,22,.12)}.market-product-image{height:224px}.market-product-image::after{content:"";position:absolute;inset:auto 0 0;height:46%;background:linear-gradient(180deg,transparent,rgba(19,21,24,.09));opacity:0;transition:opacity .22s var(--ease-out);pointer-events:none}.market-product-card:hover .market-product-image::after,.market-product-card:focus-within .market-product-image::after{opacity:1}.market-view-product{z-index:2;border-radius:999px;bottom:11px;right:11px;min-height:34px}.market-product-card:focus-within .market-view-product{opacity:1;transform:translateY(0)}.market-product-copy{padding:16px 15px 14px;min-height:179px}.market-product-copy h3{font-size:15px;line-height:1.24;min-height:37px}.market-description{margin:8px 0 10px}.market-product-specs{display:flex;flex-wrap:wrap;gap:5px;margin:0 0 13px;padding:0;list-style:none}.market-product-specs li{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border:1px solid #e7e3dc;background:#fbfaf8;color:#58534e;padding:4px 6px;font-size:9px;font-weight:750;line-height:1.15}.market-heart{width:36px;height:36px;transition:background .18s var(--ease-out),color .18s var(--ease-out),transform .18s var(--ease-out)}.market-heart:hover{background:var(--market-ink);color:#fff;transform:translateX(2px)}.market-support-card{position:relative;transition:background .2s var(--ease-out),transform .2s var(--ease-out)}.market-support-card:hover{background:#202329;transform:translateY(-2px)}.market-support-card a{min-height:36px}.market-mobile-nav{box-shadow:0 -8px 22px rgba(19,21,24,.07)}.market-mobile-nav button{min-height:48px;border-radius:10px;transition:background .18s var(--ease-out),color .18s var(--ease-out),transform .18s var(--ease-out)}.market-mobile-nav button:active{transform:scale(.96)}.market-mobile-nav button:focus-visible{outline-offset:-2px}@media (max-width:980px){.market-header-inner{grid-template-columns:auto auto minmax(160px,1fr) auto;gap:12px}.market-desktop-nav button:not(.market-language-button){display:none}.market-filter-panel{position:static}.market-catalogue{grid-template-columns:210px minmax(0,1fr);gap:26px}.market-products-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.market-hero-content::before{left:18px}}@media (max-width:760px){.market-shell{scroll-padding-top:78px;padding-bottom:76px}.market-header-search{display:none}.market-hero-content::before{display:none}.market-hero .market-kicker,.market-hero h1,.market-hero-lead,.market-hero-actions{margin-left:0}.market-hero-actions{gap:10px}.market-primary-button{flex:1;justify-content:center}.market-text-button{padding:12px 5px}.market-category-strip{padding-top:52px}.market-catalogue-heading{align-items:start}.market-products-grid{gap:12px}.market-product-image{height:174px}.market-product-copy{padding:12px;min-height:168px}.market-product-copy h3{font-size:13px;min-height:32px}.market-product-specs{gap:4px;margin-bottom:10px}.market-product-specs li{font-size:8px;padding:4px 5px}.market-view-product{opacity:1;transform:none;font-size:7px;bottom:8px;right:8px;padding:6px 7px}.market-heart{width:38px;height:38px}.market-support-card:hover{transform:none}.market-mobile-nav button:nth-child(2){background:rgba(226,58,63,.1)}}@media (prefers-reduced-motion:reduce){.market-product-card,.market-product-card:hover,.market-support-card,.market-support-card:hover,.market-heart,.market-heart:hover,.market-view-product,.market-interaction-hint{transition:none;transform:none}.market-view-product{opacity:1}}
      `}
      </style>

    </main>
  );
}
