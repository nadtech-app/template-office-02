import catalogData from "@/data/catalog.json";
import catalogIndex from "@/data/catalog-index.json";
import { CatalogListing, ProductGallery, ProductReview } from "./CatalogControls";
import "./catalog.css";

export type CatalogLink = { label: string; href: string };
export type CatalogCategory = CatalogLink & { children: CatalogCategory[] };
export type CatalogCard = {
  href: string;
  title: string;
  image: string;
  price: number;
  displayPrice: string;
  oldPrice: string;
  discount: string;
};
export type ProductDetail = {
  kind: "detail";
  title: string;
  breadcrumbs: CatalogLink[];
  meta: { label: string; value: string }[];
  gallery: string[];
  options: { label: string; values: { id: string; label: string; image: string }[] }[];
  choices: { ids: string[]; image: string; images: string[]; price: number; oldPrice: number; default: boolean }[];
  summary: string;
  description: string;
  price: string;
  oldPrice: string;
  discount: string;
  policy: string[];
  related: string[];
};
type CatalogEntry = ProductDetail | {
  kind: "listing";
  title: string;
  breadcrumbs: CatalogLink[];
  cards: string[];
};

const catalog = catalogData as Record<string, CatalogEntry>;
const cards = catalogIndex.cards as Record<string, CatalogCard>;
const getCards = (paths: string[]) => paths.map((path) => cards[path]);

function Breadcrumbs({ links }: { links: CatalogLink[] }) {
  return <nav className="catalog-crumbs" aria-label="Đường dẫn">
    <ol>{links.map(({ label, href }, index) => <li key={href}>
      {index > 0 && <span aria-hidden="true">›</span>}
      <a href={href} aria-current={index === links.length - 1 ? "page" : undefined}>{label}</a>
    </li>)}</ol>
  </nav>;
}

function Listing({ title, breadcrumbs, products, path }: {
  title: string; breadcrumbs: CatalogLink[]; products: CatalogCard[]; path: string;
}) {
  return <section className="catalog-shell">
    <Breadcrumbs links={breadcrumbs} />
    <CatalogListing path={path} title={title} products={products} sidebar={{
      categories: catalogIndex.navigation,
      banner: catalogIndex.banner,
      priceRanges: catalogIndex.priceRanges,
      sortOptions: catalogIndex.sortOptions,
      filterOptions: catalogIndex.filterOptions,
    }} />
  </section>;
}

function normalizeSearch(value: string) {
  return value.trim().toLocaleLowerCase("vi").normalize("NFD").replace(/\p{Mark}/gu, "").replaceAll("đ", "d");
}

export function CatalogSearch({ query }: { query: string }) {
  const clean = query.trim();
  const key = normalizeSearch(clean);
  const products = getCards(catalogIndex.masterCards);
  const matching = key ? products.filter(({ title }) => normalizeSearch(title).includes(key)) : [];
  return <Listing title={clean || "Tìm kiếm"} breadcrumbs={catalogIndex.searchBreadcrumbs} products={matching} path="/search/" />;
}

export default function Catalog({ path }: { path: string }) {
  const entry = catalog[path];
  if (entry.kind === "listing") {
    return <Listing title={entry.title} breadcrumbs={entry.breadcrumbs} products={getCards(entry.cards)} path={path} />;
  }
  const { description, related, breadcrumbs, ...product } = entry;
  return <section className="catalog-shell">
    <Breadcrumbs links={breadcrumbs} />
    <ProductGallery product={product} path={path} />
    <article className="catalog-detail-description">
      <div className="catalog-rich" dangerouslySetInnerHTML={{ __html: description }} />
      <ProductReview path={path} />
    </article>
    {related.length > 0 && <CatalogListing title="Sản phẩm liên quan" products={getCards(related)} path={path} />}
  </section>;
}
