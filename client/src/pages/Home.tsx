/* GTRON Japanese Product Atelier: editorial catalogue with a live product database. */
import { ArrowDownRight, ArrowRight, ArrowUpRight, Mail, MapPin, Menu, Phone, Search, ShieldCheck, Sparkles, Wrench, X } from "lucide-react";
import { useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const assets = {
  hero: "/manus-storage/gtron-hero-preview_5f250b03.jpg",
  mark: "/manus-storage/gtron-mark_99ade86d.png",
  logo: "/manus-storage/gtron-logo_32f11a1d.png",
};

type CatalogueProduct = {
  id: number;
  modelNumber: string;
  title: string;
  description: string;
  price: string | null;
  imageUrl: string | null;
  categoryName: string;
};

type ServiceLocation = {
  region: string;
  label: string;
  address: string[];
  phones?: Array<{ label?: string; number: string }>;
  email?: string;
};

const serviceLocations: ServiceLocation[] = [
  {
    region: "INDIA",
    label: "Regional service contacts",
    address: ["Support coverage across India"],
    phones: [
      { label: "Trissur", number: "+91 8606208889" }, { label: "Cochin", number: "+91 9388505577" },
      { label: "Calicut", number: "+91 9995866789" }, { label: "Uttar Pradesh", number: "+91 7043052755" },
      { label: "Bihar", number: "+91 8002048696" }, { label: "Delhi", number: "+91 9990118879" },
      { label: "Mumbai", number: "+91 9833222006" }, { label: "Kolkata", number: "+91 9830014737" },
      { label: "Tamil Nadu", number: "+91 9385151515" }, { label: "Andhra Pradesh", number: "+91 9467529615" },
    ],
  },
  {
    region: "SRI LANKA",
    label: "The IT World",
    address: ["135/1/1, Kirulapane Mawatha", "Colombo 05, Sri Lanka"],
    phones: [{ number: "+94 76 777 4502" }],
  },
  {
    region: "NEPAL",
    label: "GTRON Service Centre",
    address: ["Mills area, near Asha Cinema Hall", "District: Dhanusha, Janakpur, State-2"],
    phones: [{ number: "+977 9804810208" }],
    email: "gtronincscnepal@gmail.com",
  },
  {
    region: "BANGLADESH",
    label: "Mohammad Azad Rahman Center",
    address: ["House #2, Lane #5, Road #1, Block A", "Halishahar H/E, Chittagong", "Paramount Park, Road No. 10, Sector 7", "Uttara, Dhaka-1230"],
    phones: [{ number: "+88 01720234909" }, { number: "+88 01711106607" }],
  },
  {
    region: "OMAN",
    label: "Regional service contact",
    address: ["Call for product service and support"],
    phones: [{ number: "+968 24522234" }],
  },
  {
    region: "QATAR",
    label: "Regional service contact",
    address: ["Call for product service and support"],
    phones: [{ number: "+974 44113511" }],
  },
  {
    region: "JAPAN",
    label: "Manufacturing & support",
    address: ["Kadoma, 門真", "Osaka, Kadoma-shi 571-0050", "Japan"],
    phones: [{ number: "+81 22 970 4268" }],
    email: "gtroninc1992@gmail.com",
  },
];

function ProductCard({ product, index, onSelect }: { product: CatalogueProduct; index: number; onSelect: (product: CatalogueProduct) => void }) {
  const cardCode = String(index + 1).padStart(2, "0");

  return (
    <article className="product-card rise">
      <div className="product-media">
        <div className="corner-code">{cardCode}</div>
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={`${product.title} ${product.modelNumber}`} />
        ) : (
          <div className="image-placeholder" aria-label={`Image will be added for ${product.modelNumber}`}>
            <span>GTRON</span>
            <strong>{product.modelNumber}</strong>
          </div>
        )}
      </div>
      <div className="product-info">
        <p>{product.categoryName.toUpperCase()}</p>
        <h3>{product.modelNumber}</h3>
        <h4>{product.title}</h4>
        <p className="product-description">{product.description}</p>
        <div className="product-bottom">
          <span>{product.price ?? "PRICE ON REQUEST"}</span>
          <button type="button" onClick={() => onSelect(product)} aria-label={`View details for ${product.modelNumber}`}><ArrowUpRight /></button>
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeProduct, setActiveProduct] = useState<CatalogueProduct | null>(null);
  const productInput = useMemo(
    () => (selectedCategory ? { categorySlug: selectedCategory } : undefined),
    [selectedCategory],
  );
  const { data: categories = [] } = trpc.catalogue.categories.useQuery();
  const { data: products = [], isLoading: productsLoading, isError: productsError } =
    trpc.catalogue.products.useQuery(productInput);
  const totalProducts = categories.reduce((total, category) => total + category.productCount, 0);
  const visibleProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return products;
    return products.filter(product => [product.modelNumber, product.title, product.description, product.categoryName].some(value => value.toLowerCase().includes(query)));
  }, [products, searchTerm]);

  return (
    <main className="site-shell">
      <section className="hero">
        <div className="hero-image" style={{ backgroundImage: `url(${assets.hero})` }} />
        <div className="hero-noise" />
        <header className="nav rise">
          <a href="#top" className="brand" aria-label="GTRON home"><img src={assets.logo} alt="GTRON" /></a>
          <nav><a href="#catalog">CATALOGUE</a><a href="#heritage">OUR STORY</a><a href="#service">SERVICE</a></nav>
          <button className="menu" aria-label="Open menu"><Menu size={22} /></button>
        </header>
        <div className="hero-content" id="top">
          <div className="eyebrow rise delay-1"><i /> ESSENTIAL TECHNOLOGIES FOR YOUR HOME</div>
          <h1 className="rise delay-2">EASY ON.<br /><em>GTRON.</em></h1>
          <p className="rise delay-3">Japanese-inspired home appliances, practical product information and regional support for dependable everyday living.</p>
          <a href="#catalog" className="hero-cta rise delay-3">EXPLORE THE CATALOGUE <ArrowDownRight size={19} /></a>
        </div>
        <div className="hero-footer"><span>SCROLL TO EXPLORE</span><div /><span>2026 / PRODUCT CATALOGUE</span></div>
      </section>

      <section className="marquee" aria-label="Brand assurances"><div className="marquee-track"><span>DESIGNED IN JAPAN</span><b>✦</b><span>2–3 YEARS WARRANTY</span><b>✦</b><span>WIDE SERVICE NETWORK</span><b>✦</b><span>FREE DELIVERY SUPPORT</span><b>✦</b><span>DESIGNED IN JAPAN</span><b>✦</b><span>2–3 YEARS WARRANTY</span><b>✦</b><span>WIDE SERVICE NETWORK</span><b>✦</b><span>FREE DELIVERY SUPPORT</span><b>✦</b></div></section>

      <section className="intro" id="heritage">
        <div className="intro-meta"><span>01</span><span>OUR APPROACH</span></div>
        <div className="intro-copy"><p className="section-kicker">DESIGNED FOR THE EVERYDAY</p><h2>Technology that <em>settles</em><br />into your home.</h2><p className="lead">A quieter, more refined product catalogue. Every appliance is given space, simple information, and a clear price—so choosing what you need feels effortless.</p><a href="#catalog" className="text-link">SEE OUR PRODUCTS <ArrowRight size={18} /></a></div>
        <aside className="promise-card"><img src={assets.mark} alt="" /><p>GTRON STANDARD</p><strong>Japanese design sensibility.<br />Practical home technology.</strong></aside>
      </section>

      <section className="catalogue" id="catalog">
        <div className="catalogue-top">
          <div><p className="section-kicker">02 / PRODUCTS BY CATEGORY</p><h2>THE <em>CATALOGUE</em></h2></div>
          <p>Browse the supplied GTRON product range by category, model or description. Select a product to read its full specification summary.</p>
        </div>
        <div className="catalogue-filters" aria-label="Product categories">
          <button className={!selectedCategory ? "is-active" : ""} onClick={() => setSelectedCategory(undefined)} aria-pressed={!selectedCategory}>ALL <small>{totalProducts}</small></button>
          {categories.map(category => <button key={category.id} className={selectedCategory === category.slug ? "is-active" : ""} onClick={() => setSelectedCategory(category.slug)} aria-pressed={selectedCategory === category.slug}>{category.name.toUpperCase()} <small>{category.productCount}</small></button>)}
        </div>
        <div className="catalogue-tools">
          <label className="catalogue-search"><Search size={17} /><input value={searchTerm} onChange={event => setSearchTerm(event.target.value)} placeholder="SEARCH MODEL, PRODUCT OR DESCRIPTION" aria-label="Search products" />{searchTerm ? <button type="button" onClick={() => setSearchTerm("")} aria-label="Clear product search"><X size={15} /></button> : null}</label>
          <p>{visibleProducts.length} {visibleProducts.length === 1 ? "PRODUCT" : "PRODUCTS"} {selectedCategory ? "IN THIS CATEGORY" : "AVAILABLE"}</p>
        </div>
        {productsLoading ? <p className="catalogue-status">LOADING THE CATALOGUE…</p> : null}
        {productsError ? <p className="catalogue-status">THE CATALOGUE COULD NOT BE LOADED. PLEASE TRY AGAIN.</p> : null}
        {!productsLoading && !productsError ? <div className="catalogue-grid">{visibleProducts.map((product, index) => <ProductCard key={product.id} product={product} index={index} onSelect={setActiveProduct} />)}</div> : null}
        {!productsLoading && !productsError && visibleProducts.length === 0 ? <p className="catalogue-status">NO PRODUCTS MATCH THIS SEARCH. TRY A MODEL NUMBER OR A DIFFERENT CATEGORY.</p> : null}
        {selectedCategory ? <button className="catalogue-cta" onClick={() => setSelectedCategory(undefined)}>VIEW ALL PRODUCTS <ArrowRight size={19} /></button> : null}
      </section>

      <Dialog open={Boolean(activeProduct)} onOpenChange={open => { if (!open) setActiveProduct(null); }}>
        <DialogContent className="product-detail-dialog" aria-describedby="product-detail-description">
          {activeProduct ? <><DialogHeader><p className="detail-category">{activeProduct.categoryName}</p><DialogTitle>{activeProduct.modelNumber}</DialogTitle><DialogDescription id="product-detail-description">{activeProduct.title}</DialogDescription></DialogHeader><div className="detail-layout"><div className="detail-image">{activeProduct.imageUrl ? <img src={activeProduct.imageUrl} alt={`${activeProduct.title} ${activeProduct.modelNumber}`} /> : <div className="image-placeholder"><span>GTRON</span><strong>{activeProduct.modelNumber}</strong></div>}</div><div className="detail-copy"><p>{activeProduct.description}</p><div className="detail-price"><span>PRICE</span><strong>{activeProduct.price ?? "On request"}</strong></div><a href="#service-network" onClick={() => setActiveProduct(null)} className="detail-contact">FIND SERVICE SUPPORT <ArrowRight size={17} /></a></div></div></> : null}
        </DialogContent>
      </Dialog>

      <section className="service" id="service">
        <div className="service-heading"><p className="section-kicker">AFTER YOU BUY</p><h2>DEPENDABLE<br /><em>BY DESIGN.</em></h2></div>
        <div className="service-list"><div><ShieldCheck size={24} /><h3>2–3 YEARS</h3><p>Warranty support across selected product ranges.</p></div><div><Wrench size={24} /><h3>SERVICE READY</h3><p>Regional support contacts across India, Sri Lanka, Nepal, Bangladesh, Oman and Qatar.</p></div><div><Sparkles size={24} /><h3>PRODUCT DETAIL</h3><p>Search by model, read descriptions and find the right support contact before you buy.</p></div></div>
      </section>

      <section className="service-network" id="service-network">
        <div className="network-heading"><div><p className="section-kicker">03 / SERVICE NETWORK</p><h2>SUPPORT,<br /><em>WHERE YOU ARE.</em></h2></div><p>For product enquiries, service coordination and regional assistance, contact the GTRON network below.</p></div>
        <div className="location-grid">{serviceLocations.map(location => <article className="location-card" key={location.region}><div className="location-card-top"><MapPin size={19} /><p>{location.region}</p></div><h3>{location.label}</h3><address>{location.address.map(line => <span key={line}>{line}</span>)}</address>{location.phones?.length ? <div className="phone-list">{location.phones.map(phone => <a key={`${location.region}-${phone.number}`} href={`tel:${phone.number.replace(/[^+\d]/g, "")}`}><Phone size={14} /><span>{phone.label ? `${phone.label}: ` : ""}{phone.number}</span></a>)}</div> : null}{location.email ? <a className="email-link" href={`mailto:${location.email}`}><Mail size={14} />{location.email}</a> : null}</article>)}</div>
      </section>

      <footer><img src={assets.logo} alt="GTRON" /><span>ESSENTIAL TECHNOLOGIES FOR YOUR HOME</span><span>GTRON INC. © 2026</span></footer>

      <style>{`
        .site-shell{overflow:hidden;background:var(--gtron-paper)}
        .hero{min-height:760px;position:relative;color:#fff;background:#111316;display:flex;flex-direction:column;isolation:isolate}.hero-image{position:absolute;inset:0;background-position:center;background-size:cover;opacity:.78;z-index:-2}.hero-image:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(9,11,13,.94) 0%,rgba(9,11,13,.7) 44%,rgba(9,11,13,.25) 100%)}.hero-noise{position:absolute;inset:0;opacity:.18;z-index:-1;background-image:radial-gradient(rgba(255,255,255,.42) .7px,transparent .8px);background-size:5px 5px;mix-blend-mode:soft-light;pointer-events:none}.nav{height:96px;padding:0 clamp(22px,6vw,90px);display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.16)}.brand img{display:block;width:126px;height:48px;object-fit:contain;object-position:left;filter:drop-shadow(0 2px 9px rgba(0,0,0,.3))}.nav nav{display:flex;gap:30px}.nav nav a{color:#f4f1ec;text-decoration:none;font-size:11px;letter-spacing:1.55px;font-weight:700;position:relative}.nav nav a:first-child:after{content:"";position:absolute;left:0;bottom:-10px;width:100%;height:2px;background:var(--gtron-red)}.menu{display:none;color:#fff;background:none;border:0}.hero-content{padding:clamp(100px,18vh,160px) clamp(22px,12vw,180px) 65px;max-width:930px}.eyebrow,.section-kicker{font-size:11px;letter-spacing:1.7px;font-weight:700;display:flex;align-items:center;gap:10px}.eyebrow i{width:25px;height:2px;background:var(--gtron-red);display:inline-block}.hero h1{font-family:"Barlow Condensed",sans-serif;font-size:clamp(74px,11vw,162px);line-height:.78;letter-spacing:-3px;margin:30px 0 24px;font-weight:700}.hero h1 em,.catalogue h2 em,.intro h2 em,.service h2 em{font-style:normal;color:var(--gtron-red)}.hero-content>p{max-width:410px;line-height:1.6;color:#e9e6e1;font-size:16px;margin:0 0 32px}.hero-cta{display:inline-flex;align-items:center;gap:22px;color:#111316;text-decoration:none;background:#f8f5ef;padding:15px 19px 15px 22px;font-size:11px;letter-spacing:1.35px;font-weight:700;transition:transform .18s var(--ease-out)}.hero-cta:hover{transform:translateY(-3px)}.hero-cta:active{transform:scale(.97)}.hero-footer{margin-top:auto;padding:0 clamp(22px,6vw,90px) 31px;display:flex;align-items:center;gap:14px;color:#c9c5bd;font-size:9px;letter-spacing:1.55px}.hero-footer div{height:1px;flex:1;background:rgba(255,255,255,.25)}
        .marquee{overflow:hidden;background:var(--gtron-red);color:#fff;padding:15px 0;white-space:nowrap}.marquee-track{width:max-content;display:flex;align-items:center;gap:26px;font:600 12px/1 "Barlow Condensed",sans-serif;letter-spacing:1.85px}.marquee-track b{font-size:11px;color:#ffc6c7}.intro{min-height:630px;padding:112px clamp(22px,9vw,145px);display:grid;grid-template-columns:1fr minmax(380px,2.15fr) minmax(245px,1fr);gap:50px;background:var(--gtron-mist);position:relative}.intro:before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(23,25,29,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(23,25,29,.035) 1px,transparent 1px);background-size:42px 42px;mask-image:linear-gradient(90deg,#000,transparent 75%);pointer-events:none}.intro>*{position:relative}.intro-meta{display:flex;flex-direction:column;justify-content:space-between;color:var(--gtron-muted);font:500 12px "Barlow Condensed",sans-serif;letter-spacing:1.5px}.intro-meta span:first-child{font-size:54px;line-height:1;color:var(--gtron-red)}.intro-copy h2,.catalogue h2,.service h2{font:600 clamp(48px,6vw,88px)/.85 "Barlow Condensed",sans-serif;letter-spacing:-1.6px;margin:18px 0 28px}.lead{max-width:450px;color:#66625c;line-height:1.75;font-size:15px}.text-link{display:inline-flex;align-items:center;gap:9px;margin-top:18px;color:var(--gtron-ink);text-decoration:none;border-bottom:1px solid var(--gtron-red);padding-bottom:7px;font-size:11px;letter-spacing:1.3px;font-weight:700}.promise-card{background:var(--gtron-deep);color:#fff;align-self:end;padding:28px;min-height:305px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:22px 22px 0 #d8d4cd}.promise-card img{width:49px;height:49px;object-fit:contain;object-position:left}.promise-card p{font-size:10px;letter-spacing:1.6px;color:#c3bfb9;margin:0}.promise-card strong{font:500 24px/1 "Barlow Condensed",sans-serif;letter-spacing:.2px}
        .catalogue{padding:112px clamp(22px,6vw,90px) 120px;background:#fbfaf8}.catalogue-top{display:grid;grid-template-columns:1.3fr 1fr;align-items:end;gap:40px;margin-bottom:28px;border-bottom:1px solid var(--gtron-line);padding-bottom:28px}.catalogue-top p:last-child{max-width:390px;margin:0 0 5px;color:var(--gtron-muted);line-height:1.65;font-size:14px}.catalogue h2{margin:13px 0 0}.catalogue-filters{display:flex;gap:9px;overflow-x:auto;padding:0 0 26px}.catalogue-filters button{border:1px solid #d9d5cf;background:transparent;color:#605c56;white-space:nowrap;padding:9px 12px;font-size:10px;font-weight:700;letter-spacing:1px;transition:background .18s var(--ease-out),color .18s var(--ease-out),border-color .18s var(--ease-out)}.catalogue-filters button:hover,.catalogue-filters button.is-active{background:var(--gtron-deep);color:#fff;border-color:var(--gtron-deep)}.catalogue-filters small{margin-left:5px;color:var(--gtron-red);font:600 13px "Barlow Condensed"}.catalogue-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:18px}.catalogue-status{border:1px dashed #d9d5cf;padding:30px 20px;color:var(--gtron-muted);font-size:11px;letter-spacing:1.1px;text-align:center}.product-card{background:#fff;border:1px solid #e6e2dc;min-width:0;transition:transform .25s var(--ease-out),box-shadow .25s var(--ease-out)}.product-card:hover{transform:translateY(-7px);box-shadow:0 18px 32px rgba(22,22,22,.1)}.product-media{aspect-ratio:1/1.08;position:relative;background:#f4f1ec;overflow:hidden;padding:18px;display:flex;align-items:center;justify-content:center}.product-media:after{content:"";position:absolute;width:62%;height:11px;background:rgba(31,28,25,.13);filter:blur(9px);border-radius:50%;bottom:20px;left:19%}.product-media img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply;position:relative;z-index:1}.image-placeholder{height:100%;width:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;border:1px dashed #cfc9c1;color:var(--gtron-muted);position:relative;z-index:1}.image-placeholder span{font-size:10px;letter-spacing:2px}.image-placeholder strong{font:600 25px "Barlow Condensed";margin-top:7px;color:var(--gtron-red)}.corner-code{position:absolute;top:14px;left:16px;color:var(--gtron-red);font:600 16px "Barlow Condensed";z-index:2}.product-info{padding:21px 20px 17px}.product-info p{font-size:9px;color:var(--gtron-red);font-weight:700;letter-spacing:1.4px;margin:0 0 9px}.product-info h3{font:600 27px/.9 "Barlow Condensed";letter-spacing:.2px;margin:0 0 8px}.product-info h4{font-size:12px;font-weight:500;margin:0;color:#6e6a65}.product-bottom{border-top:1px solid var(--gtron-line);padding-top:15px;margin-top:19px;display:flex;justify-content:space-between;align-items:center}.product-bottom span{font:600 15px "Barlow Condensed";color:var(--gtron-red);letter-spacing:.4px}.product-bottom button{border:0;border-radius:50%;width:28px;height:28px;background:var(--gtron-deep);color:#fff;display:grid;place-items:center;transition:background .16s ease,transform .16s ease}.product-bottom button:hover{background:var(--gtron-red);transform:rotate(45deg)}.product-bottom svg{width:14px}.catalogue-cta{display:flex;align-items:center;gap:17px;margin:52px auto 0;border:1px solid var(--gtron-ink);padding:15px 24px;background:none;font-size:11px;font-weight:700;letter-spacing:1.5px;transition:background .2s ease,color .2s ease}.catalogue-cta:hover{background:var(--gtron-ink);color:#fff}
        .service{background:var(--gtron-deep);color:#fff;padding:104px clamp(22px,9vw,145px);display:grid;grid-template-columns:1fr 1.6fr;gap:90px;position:relative}.service:after{content:"";position:absolute;right:8vw;top:0;width:1px;height:100%;background:rgba(255,255,255,.13)}.service h2{margin-top:16px}.service-list{display:grid;grid-template-columns:repeat(3,1fr);gap:28px;align-self:end}.service-list div{border-top:1px solid rgba(255,255,255,.24);padding-top:21px}.service-list svg{color:var(--gtron-red);margin-bottom:32px}.service-list h3{font:600 24px "Barlow Condensed";letter-spacing:1px;margin:0 0 10px}.service-list p{font-size:13px;line-height:1.6;color:#bbb7b0;margin:0}footer{padding:30px clamp(22px,6vw,90px);display:grid;grid-template-columns:1fr 1fr 1fr;align-items:center;background:#0a0c0f;color:#a7a39c;font-size:9px;letter-spacing:1.3px}footer img{width:104px;height:34px;object-fit:contain;object-position:left}footer span:nth-child(2){text-align:center}footer span:last-child{text-align:right}
        @media(max-width:900px){.nav nav{display:none}.menu{display:block}.hero{min-height:650px}.hero-content{padding-left:7vw}.intro{grid-template-columns:1fr;gap:44px;padding-block:72px}.intro-meta{flex-direction:row;align-items:center}.intro-meta span:first-child{font-size:32px}.promise-card{max-width:340px;min-height:250px}.service{grid-template-columns:1fr;gap:45px}.service-list{max-width:800px}.service:after{display:none}}
        @media(max-width:560px){.hero-content{padding-top:105px}.hero h1{font-size:76px;letter-spacing:-2px}.hero-footer span:last-child{display:none}.catalogue-top{grid-template-columns:1fr;gap:18px}.catalogue-grid{grid-template-columns:1fr}.service-list{grid-template-columns:1fr;gap:36px}.service{padding-block:70px}.service-list svg{margin-bottom:18px}.nav{height:78px}.brand img{width:104px}.intro{padding-inline:26px}footer{grid-template-columns:1fr;gap:16px}footer span:nth-child(2),footer span:last-child{text-align:left}}
        .catalogue-filters{padding-bottom:17px}.catalogue-tools{display:flex;justify-content:space-between;gap:24px;align-items:center;margin:0 0 28px}.catalogue-tools>p{font:600 11px "Barlow Condensed";letter-spacing:1.25px;color:#77716b;white-space:nowrap;margin:0}.catalogue-search{width:min(430px,100%);border:1px solid #d9d5cf;background:#fff;display:flex;align-items:center;gap:10px;padding:0 12px;color:var(--gtron-red)}.catalogue-search input{border:0;outline:0;box-shadow:none;background:transparent;width:100%;height:43px;color:var(--gtron-ink);font-size:11px;letter-spacing:1px}.catalogue-search input::placeholder{color:#8a857e}.catalogue-search button{border:0;background:transparent;color:#6e6a65;padding:4px;display:grid;place-items:center}.product-card{display:flex;flex-direction:column}.product-info{display:flex;flex:1;flex-direction:column}.product-info .product-description{font-size:12px!important;font-weight:400!important;letter-spacing:0!important;color:#77716b!important;line-height:1.55;margin:14px 0 0!important;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}.product-bottom{margin-top:auto}.product-bottom button{width:31px;height:31px}.product-detail-dialog{max-width:780px!important;border:0!important;border-radius:0!important;background:#fbfaf8!important;padding:32px!important}.detail-category{font-size:10px!important;font-weight:700;letter-spacing:1.5px;color:var(--gtron-red);margin:0}.product-detail-dialog [data-slot="dialog-title"]{font:600 46px/.9 "Barlow Condensed";letter-spacing:.3px;color:var(--gtron-ink)}.product-detail-dialog [data-slot="dialog-description"]{font-size:14px;color:#6e6a65}.detail-layout{display:grid;grid-template-columns:minmax(220px,.95fr) 1.15fr;gap:28px;align-items:start;margin-top:8px}.detail-image{background:#f1eee8;aspect-ratio:1;display:flex;align-items:center;justify-content:center;padding:22px}.detail-image img{max-width:100%;max-height:100%;object-fit:contain;mix-blend-mode:multiply}.detail-copy>p{font-size:14px;line-height:1.75;color:#5c5751;margin:0}.detail-price{margin-top:25px;border-top:1px solid #ddd7cf;padding-top:15px;display:flex;justify-content:space-between;align-items:end}.detail-price span{font-size:10px;font-weight:700;letter-spacing:1.3px;color:#716c65}.detail-price strong{font:600 23px "Barlow Condensed";color:var(--gtron-red)}.detail-contact{display:inline-flex;align-items:center;gap:9px;color:var(--gtron-ink);font-size:10px;font-weight:700;letter-spacing:1.15px;text-decoration:none;border-bottom:1px solid var(--gtron-red);padding-bottom:7px;margin-top:25px}.service-network{padding:112px clamp(22px,6vw,90px);background:#eeeae3}.network-heading{display:grid;grid-template-columns:1.3fr 1fr;gap:42px;align-items:end;border-bottom:1px solid #d5d0c8;padding-bottom:30px}.network-heading h2{font:600 clamp(45px,6vw,82px)/.86 "Barlow Condensed";letter-spacing:-1.5px;margin:16px 0 0}.network-heading h2 em{font-style:normal;color:var(--gtron-red)}.network-heading>p{font-size:14px;line-height:1.7;color:#68635d;margin:0 0 3px;max-width:390px}.location-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px;margin-top:28px}.location-card{background:#fbfaf8;padding:25px;min-height:286px;display:flex;flex-direction:column;border-top:3px solid var(--gtron-red);box-shadow:0 8px 22px rgba(38,34,29,.06)}.location-card-top{display:flex;align-items:center;gap:8px;color:var(--gtron-red)}.location-card-top svg{flex:none}.location-card-top p{font-size:10px;letter-spacing:1.5px;font-weight:700;margin:0}.location-card h3{font:600 27px/1 "Barlow Condensed";letter-spacing:.3px;margin:17px 0 15px;color:var(--gtron-ink)}.location-card address{font-style:normal;font-size:13px;line-height:1.63;color:#68635d}.location-card address span{display:block}.phone-list{margin-top:auto;padding-top:18px;border-top:1px solid #e0dbd2;display:flex;flex-direction:column;gap:8px}.phone-list a,.email-link{display:flex;align-items:flex-start;gap:7px;color:#b92335;text-decoration:none;font-size:12px;line-height:1.35}.phone-list svg,.email-link svg{margin-top:1px;flex:none}.email-link{margin-top:11px;overflow-wrap:anywhere}.location-card:first-child{grid-row:span 2;min-height:585px}.location-card:first-child .phone-list{gap:10px}.location-card:first-child .phone-list a{font-size:13px}.location-card:first-child .phone-list a:not(:last-child){border-bottom:1px solid #eeeae4;padding-bottom:9px}@media(max-width:900px){.network-heading{grid-template-columns:1fr;gap:18px}.location-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.location-card:first-child{grid-row:auto;min-height:0}.location-card:first-child .phone-list{margin-top:18px}}@media(max-width:560px){.catalogue-tools{align-items:stretch;flex-direction:column;gap:10px}.catalogue-tools>p{white-space:normal}.detail-layout{grid-template-columns:1fr}.product-detail-dialog{padding:24px!important;max-height:88vh;overflow-y:auto}.product-detail-dialog [data-slot="dialog-title"]{font-size:39px}.service-network{padding-block:72px}.location-grid{grid-template-columns:1fr}.location-card{min-height:0}.location-card:first-child{min-height:0}}
      `}</style>
    </main>
  );
}
