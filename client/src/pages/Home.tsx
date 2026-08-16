/* GTRON Japanese Product Atelier: editorial catalogue with a live product database. */
import { ArrowDownRight, ArrowRight, ArrowUpRight, Menu, ShieldCheck, Sparkles, Wrench } from "lucide-react";
import { useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";

const assets = {
  hero: "/manus-storage/gtron-hero-preview_5f250b03.jpg",
  mark: "/manus-storage/gtron-mark_99ade86d.png",
  logo: "/manus-storage/gtron-logo_32f11a1d.png",
};

type CatalogueProduct = {
  id: number;
  modelNumber: string;
  title: string;
  price: string | null;
  imageUrl: string | null;
  categoryName: string;
};

function ProductCard({ product, index }: { product: CatalogueProduct; index: number }) {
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
        <div className="product-bottom">
          <span>{product.price ?? "—"}</span>
          <button aria-label={`View ${product.modelNumber}`}><ArrowUpRight /></button>
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const productInput = useMemo(
    () => (selectedCategory ? { categorySlug: selectedCategory } : undefined),
    [selectedCategory],
  );
  const { data: categories = [] } = trpc.catalogue.categories.useQuery();
  const { data: products = [], isLoading: productsLoading, isError: productsError } =
    trpc.catalogue.products.useQuery(productInput);
  const totalProducts = categories.reduce((total, category) => total + category.productCount, 0);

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
          <p className="rise delay-3">Japanese-inspired home appliances, designed for dependable everyday living.</p>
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
          <p>Browse the supplied GTRON product range by category. Prices and product imagery can be kept current from the admin panel.</p>
        </div>
        <div className="catalogue-filters" aria-label="Product categories">
          <button className={!selectedCategory ? "is-active" : ""} onClick={() => setSelectedCategory(undefined)} aria-pressed={!selectedCategory}>ALL <small>{totalProducts}</small></button>
          {categories.map(category => <button key={category.id} className={selectedCategory === category.slug ? "is-active" : ""} onClick={() => setSelectedCategory(category.slug)} aria-pressed={selectedCategory === category.slug}>{category.name.toUpperCase()} <small>{category.productCount}</small></button>)}
        </div>
        {productsLoading ? <p className="catalogue-status">LOADING THE CATALOGUE…</p> : null}
        {productsError ? <p className="catalogue-status">THE CATALOGUE COULD NOT BE LOADED. PLEASE TRY AGAIN.</p> : null}
        {!productsLoading && !productsError ? <div className="catalogue-grid">{products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div> : null}
        {!productsLoading && !productsError && products.length === 0 ? <p className="catalogue-status">NO PRODUCTS ARE AVAILABLE IN THIS CATEGORY YET.</p> : null}
        {selectedCategory ? <button className="catalogue-cta" onClick={() => setSelectedCategory(undefined)}>VIEW ALL PRODUCTS <ArrowRight size={19} /></button> : null}
      </section>

      <section className="service" id="service">
        <div className="service-heading"><p className="section-kicker">AFTER YOU BUY</p><h2>DEPENDABLE<br /><em>BY DESIGN.</em></h2></div>
        <div className="service-list"><div><ShieldCheck size={24} /><h3>2–3 YEARS</h3><p>Warranty support across selected product ranges.</p></div><div><Wrench size={24} /><h3>SERVICE READY</h3><p>Support network across India, Sri Lanka, Nepal, Bangladesh, Oman and Qatar.</p></div><div><Sparkles size={24} /><h3>THE GTRON STANDARD</h3><p>Clear information, practical features and technology designed for everyday living.</p></div></div>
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
      `}</style>
    </main>
  );
}
