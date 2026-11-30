"use client";

/* eslint-disable @next/next/no-img-element -- Images are local, pre-optimized WebP assets. */
import { useRef, useState, useSyncExternalStore, type TouchEvent } from "react";
import type { CatalogCard, CatalogCategory, ProductDetail } from "./Catalog";
import { AddToCart } from "./StoreControls";
import { Icon } from "./Icon";

type PriceRange = { label: string; from: number; to: number };
type Sidebar = {
  categories: CatalogCategory[];
  banner: string;
  priceRanges: PriceRange[];
  sortOptions: string[];
  filterOptions: string[];
};

function Card({ product }: { product: CatalogCard }) {
  return <article className="catalog-card">
    <a className="catalog-card-image" href={product.href}>
      <img src={product.image} alt={product.title} loading="lazy" />
      {product.discount && <span>{product.discount}<small>Giảm</small></span>}
    </a>
    <h3><a href={product.href}>{product.title}</a></h3>
    <p className="catalog-card-price">{product.displayPrice} {product.oldPrice && <del>{product.oldPrice}</del>}</p>
    <AddToCart item={product} className="catalog-add">
      <Icon name="cart-shopping" /> Thêm vào giỏ
    </AddToCart>
  </article>;
}

function Categories({ categories, path }: { categories: CatalogCategory[]; path: string }) {
  const [expanded, setExpanded] = useState<string[]>([]);
  function toggle(href: string) {
    setExpanded((previous) => previous.includes(href) ? previous.filter((value) => value !== href) : [...previous, href]);
  }
  return <ul className="catalog-categories">
    {categories.map(({ label, href, children }) => {
      const open = expanded.includes(href);
      return <li key={href}>
        <div><a href={href} aria-current={href === path ? "page" : undefined}>{label}</a>
          {children.length > 0 && <button type="button" onClick={() => toggle(href)} aria-expanded={open} aria-label={`Danh mục ${label}`}>{open ? "−" : "+"}</button>}
        </div>
        {open && <ul>{children.map((child) => <li key={child.href}><a href={child.href} aria-current={child.href === path ? "page" : undefined}>{child.label}</a></li>)}</ul>}
      </li>;
    })}
  </ul>;
}

function subscribeToQuery(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener("catalog:query", callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener("catalog:query", callback);
  };
}

function FilteredListing({ path, title, products, sidebar }: {
  path: string; title: string; products: CatalogCard[]; sidebar: Sidebar;
}) {
  const query = useSyncExternalStore(subscribeToQuery, () => window.location.search, () => "");
  const params = new URLSearchParams(query);
  const from = Number(params.get("f"));
  const to = Number(params.get("t"));
  const order = Number(params.get("o"));
  const sort = Number.isInteger(order) && order >= 1 && order <= sidebar.sortOptions.length ? order : 1;
  const types = (params.get("type") ?? "").split(",").filter((value) => ["1", "2", "3"].includes(value));
  function updateParams(fields: Record<string, string | number>) {
    for (const [key, value] of Object.entries(fields)) {
      if (value) params.set(key, String(value));
      else params.delete(key);
    }
    const query = params.toString();
    window.history.pushState(null, "", `${window.location.pathname}${query ? "?" + query : ""}`);
    window.dispatchEvent(new Event("catalog:query"));
  }
  function updateType(type: string) {
    updateParams({ type: (types.includes(type) ? types.filter((value) => value !== type) : [...types, type]).join(",") });
  }

  const matching = products.filter((card) =>
    (!from || card.price >= from) && (!to || card.price <= to) &&
    (!types.length || types.includes("2") || types.includes("3") || Boolean(card.oldPrice))
  );
  if (sort === 2 || sort === 3) {
    matching.sort((a, b) => (a.price - b.price) * (sort === 2 ? 1 : -1));
  } else if (sort === 4 || sort === 5) {
    matching.sort((a, b) => a.title.localeCompare(b.title, "vi") * (sort === 4 ? 1 : -1));
  }

  return <div className="catalog-columns">
    <aside className="catalog-sidebar">
      <section><h2>Danh mục</h2><Categories categories={sidebar.categories} path={path} /></section>
      <section><h2>Khoảng giá</h2><ul className="catalog-prices">
        {sidebar.priceRanges.map((range) => <li key={range.label}>
          <button type="button" aria-pressed={range.from === from && range.to === to}
            onClick={() => updateParams({ f: range.from, t: range.to })}>{range.label}</button>
        </li>)}
      </ul></section>
      <img className="catalog-sidebar-banner" src={sidebar.banner} alt="" loading="lazy" />
    </aside>
    <div className="catalog-results">
      <h1>{title}</h1>
      <div className="catalog-filter">
        <div className="catalog-filter-checks">
          {sidebar.filterOptions.map((label, index) => <label key={label}>
            <input type="checkbox" checked={types.includes(String(index + 1))} onChange={() => updateType(String(index + 1))} />{label}
          </label>)}
        </div>
        <label className="catalog-sort">Xếp theo:
          <select value={sort} onChange={(event) => updateParams({ o: event.currentTarget.value })}>
            {sidebar.sortOptions.map((label, index) => <option key={label} value={index + 1}>{label}</option>)}
          </select>
          <Icon name="chevron-down" />
        </label>
      </div>
      {matching.length > 0
        ? <div className="catalog-grid">{matching.map((product) => <Card key={product.href} product={product} />)}</div>
        : <p className="catalog-empty" role="status">Dữ liệu đang được cập nhật, vui lòng quay lại sau!</p>}
    </div>
  </div>;
}

export function CatalogListing({ path, title, products, sidebar }: {
  path: string; title: string; products: CatalogCard[]; sidebar?: Sidebar;
}) {
  if (sidebar) return <FilteredListing path={path} title={title} products={products} sidebar={sidebar} />;
  return <section className="catalog-related">
    <h2>{title}</h2>
    <div className="catalog-related-items">
      {products.map((product) => <Card key={product.href} product={product} />)}
    </div>
  </section>;
}

const formatPrice = (price: number) => `${price.toLocaleString("en-US")} đ`;
const priceNumber = (price: string) => Number(price.replace(/\D/g, ""));
const stars = Array.from({ length: 5 }, (_, i) => <i key={i} className="fa-solid fa-star" aria-hidden="true" />);
const integerQuantity = (value: number) => Math.min(9999, Math.max(1, value || 1));

export function ProductGallery({ product, path }: {
  product: Omit<ProductDetail, "breadcrumbs" | "description" | "related">; path: string;
}) {
  const defaultChoice = product.choices.find((choice) => choice.default) ?? product.choices[0];
  const [selection, setSelection] = useState(defaultChoice?.ids ?? []);
  const [activeIndex, setActiveIndex] = useState(0);
  const [quantity, setQuantity] = useState("1");
  const dialog = useRef<HTMLDialogElement>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const touchStart = useRef(0);
  const choice = product.choices.find((candidate) => candidate.ids.every((id) => selection.includes(id)));
  const gallery = [...new Set([...(choice ? [choice.image, ...choice.images] : []), ...product.gallery].filter(Boolean))];
  const price = choice?.price ?? priceNumber(product.price);
  const oldPrice = choice ? choice.oldPrice : priceNumber(product.oldPrice);
  const discount = oldPrice && price && Math.round((1 - price / oldPrice) * 100);
  const suffix = product.options.flatMap(({ values }) => values.filter(({ id }) => selection.includes(id)).map(({ label }) => label)).join(" · ");
  const cartItem = { title: product.title + (suffix ? ` — ${suffix}` : ""), href: path, image: gallery[0], price };

  function setImage(next: number) {
    const index = (next + gallery.length) % gallery.length;
    setActiveIndex(index);
    const viewport = thumbs.current;
    const thumb = viewport?.children[index];
    if (viewport && thumb instanceof HTMLElement) {
      const offset = thumb.offsetLeft;
      if (offset < viewport.scrollLeft || offset + thumb.offsetWidth > viewport.scrollLeft + viewport.clientWidth) {
        viewport.scrollTo({ left: offset, behavior: "smooth" });
      }
    }
  }
  function selectOption(groupIndex: number, optionId: string) {
    const withoutGroup = selection.filter((id) => !product.options[groupIndex].values.some((value) => value.id === id));
    const candidates = product.choices.filter(({ ids }) => ids.includes(optionId));
    const matching = candidates.find(({ ids }) => withoutGroup.every((id) => ids.includes(id)));
    const next = matching ?? candidates[0];
    if (next) {
      setSelection(next.ids);
      setActiveIndex(0);
      thumbs.current?.scrollTo({ left: 0 });
    }
  }
  function swipe(event: TouchEvent) {
    const delta = event.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(delta) > 45) setImage(activeIndex + (delta < 0 ? 1 : -1));
  }
  function share(network: string) {
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(product.title);
    const destinations: Record<string, string> = {
      Facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      Pinterest: `https://pinterest.com/pin/create/button/?url=${url}&description=${title}&media=${encodeURIComponent(new URL(gallery[activeIndex], window.location.href).href)}`,
      X: `https://twitter.com/intent/tweet?text=${title}&url=${url}`,
      LinkedIn: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
    };
    window.open(destinations[network], "_blank", "noopener,noreferrer");
  }
  function arrows() {
    return gallery.length > 1 && <>
      <button type="button" className="catalog-gallery-prev" aria-label="Ảnh trước" onClick={() => setImage(activeIndex - 1)}><i className="fa-solid fa-chevron-left" aria-hidden="true" /></button>
      <button type="button" className="catalog-gallery-next" aria-label="Ảnh tiếp theo" onClick={() => setImage(activeIndex + 1)}><i className="fa-solid fa-chevron-right" aria-hidden="true" /></button>
    </>;
  }

  return <div className="catalog-product">
    <div className="catalog-gallery">
      <div className="catalog-gallery-image" onTouchStart={(event) => { touchStart.current = event.touches[0].clientX; }} onTouchEnd={swipe}>
        <button type="button" aria-label="Phóng to ảnh" onClick={() => dialog.current?.showModal()}>
          <img src={gallery[activeIndex]} alt={product.title} />
        </button>
        {arrows()}
      </div>
      {gallery.length > 1 && <div className="catalog-thumbs" ref={thumbs}>
        {gallery.map((image, index) => <button type="button" key={image} aria-label={`Ảnh ${index + 1}`}
          aria-pressed={activeIndex === index} onClick={() => setImage(index)}>
          <img src={image} alt="" loading="lazy" />
        </button>)}
      </div>}
      <div className="catalog-share"><span>Chia sẻ:</span>
        {Object.entries({ Facebook: <Icon name="facebook-f" />, Pinterest: <i className="fa-brands fa-pinterest-p" aria-hidden="true" />, X: <i className="fa-brands fa-x-twitter" aria-hidden="true" />, LinkedIn: <i className="fa-brands fa-linkedin-in" aria-hidden="true" /> }).map(([name, icon]) =>
          <button type="button" key={name} aria-label={`Chia sẻ qua ${name}`} onClick={() => share(name)}>{icon}</button>)}
      </div>
      <dialog className="catalog-gallery-dialog" ref={dialog} aria-label={product.title} onKeyDown={(event) => {
        if (event.key === "ArrowLeft") setImage(activeIndex - 1);
        if (event.key === "ArrowRight") setImage(activeIndex + 1);
      }} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <button type="button" className="catalog-gallery-close" aria-label="Đóng ảnh" onClick={() => dialog.current?.close()}><Icon name="xmark" /></button>
        <div className="catalog-gallery-image">
          <img src={gallery[activeIndex]} alt={product.title} />
          {arrows()}
        </div>
      </dialog>
    </div>
    <div className="catalog-product-info">
      <h1>{product.title}</h1>
      <div className="catalog-product-meta">
        {product.meta.filter(({ value }) => value).map(({ label, value }) => <span key={label}>{label} <strong>{value}</strong></span>)}
        <a href="#reviewcontent"><span className="catalog-stars" aria-label="5 sao">{stars}</span> (1 đánh giá)</a>
      </div>
      {product.summary && <div className="catalog-rich catalog-product-summary" dangerouslySetInnerHTML={{ __html: product.summary }} />}
      <div className="catalog-detail-price">
        <strong>{price ? formatPrice(price) : product.price}</strong>
        {oldPrice > 0 && <del>{formatPrice(oldPrice)}</del>}
        {discount > 0 && <span>-{discount}%</span>}
      </div>
      {product.options.map(({ label, values }, groupIndex) => <fieldset className="catalog-variants" key={label}>
        <legend>{label}:</legend>
        {values.map((option) => <button type="button" key={option.id} onClick={() => selectOption(groupIndex, option.id)}
          aria-pressed={selection.includes(option.id)} disabled={!product.choices.some(({ ids }) => ids.includes(option.id))}>
          {option.image && <img src={option.image} alt="" loading="lazy" />}{option.label}
        </button>)}
      </fieldset>)}
      <div className="catalog-purchase">
        <div className="catalog-quantity">
          <label htmlFor="catalog-quantity">Số lượng:</label>
          <div>
            <button type="button" aria-label="Giảm số lượng" onClick={() => setQuantity(String(integerQuantity(Number(quantity) - 1)))}>−</button>
            <input id="catalog-quantity" type="text" inputMode="numeric" maxLength={4} value={quantity}
              onChange={(event) => setQuantity(event.currentTarget.value.replace(/\D/g, ""))}
              onBlur={() => setQuantity(String(integerQuantity(Number(quantity))))} />
            <button type="button" aria-label="Tăng số lượng" onClick={() => setQuantity(String(integerQuantity(Number(quantity) + 1)))}>+</button>
          </div>
        </div>
        <AddToCart className="catalog-detail-add" item={cartItem} quantity={integerQuantity(Number(quantity))}>
          THÊM VÀO GIỎ HÀNG
        </AddToCart>
        <AddToCart className="catalog-detail-buy" item={cartItem} quantity={integerQuantity(Number(quantity))} buyNow>
          MUA NGAY
        </AddToCart>
      </div>
      {product.policy.length > 0 && <ul className="catalog-policy">
        {product.policy.map((policy, index) => <li key={policy}>
          <Icon name={index === 0 ? "arrow-rotate-right" : index === 1 ? "truck-fast" : "shield-check"} />{policy}
        </li>)}
      </ul>}
    </div>
  </div>;
}

const memoryVotes = new Map<string, number>();
const voteEvent = "catalog:vote";

function subscribeToVotes(callback: () => void) {
  window.addEventListener(voteEvent, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(voteEvent, callback);
    window.removeEventListener("storage", callback);
  };
}

export function ProductReview({ path }: { path: string }) {
  const key = `catalog-vote:${path}`;
  const storedVote = useSyncExternalStore(subscribeToVotes, () => {
    try {
      return Number(localStorage.getItem(key)) || 0;
    } catch {
      return memoryVotes.get(key) ?? 0;
    }
  }, () => 0);
  const options = [{ icon: "😄", label: "Thích", score: 5 }, { icon: "🙂", label: "Bình thường", score: 4 }, { icon: "☹️", label: "Không thích", score: 3 }];
  return <div className="catalog-review" id="reviewcontent">
    <div className="catalog-review-result">
      <strong>{storedVote ? (5 + storedVote) / 2 : 5}</strong>
      <div><div className="catalog-stars" aria-label="Xếp hạng">{stars}</div><small>{storedVote ? 2 : 1} lượt bình chọn</small></div>
    </div>
    <span>Bạn có thích bài viết này không?</span>
    <div className="catalog-review-options">
      {options.map(({ icon, label, score }) => <button key={score} type="button" aria-pressed={storedVote === score} onClick={() => {
        try {
          localStorage.setItem(key, String(score));
        } catch {
          memoryVotes.set(key, score);
        }
        window.dispatchEvent(new Event(voteEvent));
      }}><span aria-hidden="true">{icon}</span>{label}</button>)}
    </div>
  </div>;
}
