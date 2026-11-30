/* eslint-disable @next/next/no-img-element */
import data from "@/data/home.json";
import { Icon } from "./Icon";
import { AddToCart } from "./StoreControls";
import HomeCarousel from "./HomeCarousel";
import "./home.css";

const { labels } = data;

function SectionTitle({ heading, title }: { heading: string; title: string }) {
  return <header className="bh-section-header"><p>{heading}</p><h2>{title}</h2></header>;
}

function MoreLink({ href, children = labels.all }: { href: string; children?: string }) {
  return <a className="bh-button" href={href}>{children}<span aria-hidden="true">⟶</span></a>;
}

function Services() {
  return (
    <section className="bh-container bh-services" id="dich-vu">
      <SectionTitle heading={data.services.heading} title={data.services.title} />
      <div className="bh-service-grid">
        {data.services.cards.map(card => (
          <article className="bh-service-card" key={card.href}>
            <a className="bh-service-image" href={card.href} tabIndex={-1} aria-hidden="true">
              <img src={card.image} alt="" loading="lazy" />
            </a>
            <div className="bh-service-body">
              <p className="bh-step-number">{card.number}</p>
              <h3>{card.title}</h3>
              <p className="bh-clamp">{card.description}</p>
              <a className="bh-circle-link" href={card.href} aria-label={card.title}>⟶</a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Process() {
  return (
    <section className="bh-container bh-process">
      <SectionTitle heading={data.process.heading} title={data.process.title} />
      <ol className="bh-process-grid">
        {data.process.cards.map(card => (
          <li className="bh-process-step" key={card.number}>
            <div className="bh-process-icon" aria-hidden="true">
              <svg viewBox={card.icon.viewBox} fill="currentColor">
                {card.icon.paths.map((path, i) => <path key={i} {...path} />)}
              </svg>
            </div>
            <div className="bh-process-card">
              <p className="bh-step-number">{card.number}</p>
              <h3>{card.title}</h3>
              <p className="bh-clamp">{card.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ProductCard({ item }: { item: (typeof data.products)[number]["items"][number] }) {
  return (
    <article className="bh-product-card">
      <a className="bh-product-image" href={item.href} tabIndex={-1} aria-hidden="true">
        <img src={item.image} alt="" loading="lazy" />
        {item.discount && <span className="bh-discount"><b>{item.discount}</b><small>{labels.discount}</small></span>}
      </a>
      <h3 className="bh-clamp"><a href={item.href}>{item.title}</a></h3>
      <div className="bh-price">
        <strong>{item.price}</strong>
        {item.oldPrice && <s>{item.oldPrice}</s>}
      </div>
      <AddToCart item={item} className="bh-button bh-add-cart">
        <Icon name="cart-shopping" />
        {labels.addToCart}
      </AddToCart>
    </article>
  );
}

function ProductSections() {
  return data.products.map(section => (
    <section className="bh-container bh-product-section" key={section.href}>
      <div className={section.background ? "bh-promo" : undefined} style={section.background ? { backgroundImage: `url("${section.background}")` } : undefined}>
        <h2 className="bh-heading">{section.title}</h2>
        <HomeCarousel kind="products" label={section.title} labels={labels}>
          {section.items.map(item => <ProductCard key={item.href} item={item} />)}
        </HomeCarousel>
        <div className="bh-more"><MoreLink href={section.href} /></div>
      </div>
    </section>
  ));
}

function NewsCard({ item, featured = false }: { item: (typeof data.news.items)[number]; featured?: boolean }) {
  return (
    <article className={`bh-news-card ${featured ? "bh-news-feature" : "bh-news-small"}`}>
      <a className="bh-news-image" href={item.href} tabIndex={-1} aria-hidden="true">
        <img src={item.image} alt="" loading="lazy" />
      </a>
      <div className="bh-news-content">
        <h3 className="bh-clamp"><a href={item.href}>{item.title}</a></h3>
        {featured && <p>{item.description}</p>}
        <time dateTime={item.dateTime}><Icon name="calendar-lines" /> {item.date}</time>
        {featured
          ? <MoreLink href={item.href}>{labels.detail}</MoreLink>
          : <a href={item.href} aria-label={item.title} className="bh-circle-link">⟶</a>}
      </div>
    </article>
  );
}

export default function Home() {
  return (
    <div className="bh-home">
      <HomeCarousel kind="hero" label="Khuyến mãi" labels={labels}>
        {data.hero.map((item, i) => <img className="bh-hero-image" key={item.image} src={item.image} alt={item.alt} fetchPriority={i === 0 ? "high" : undefined} />)}
      </HomeCarousel>
      <Services />
      <Process />
      <ProductSections />
      <section className="bh-container bh-inline-banners" aria-label="Khuyến mãi">
        {data.banners.map(item => <img key={item.image} src={item.image} alt={item.alt} loading="lazy" />)}
      </section>
      <section className="bh-container bh-news">
        <h2 className="bh-heading">{data.news.title}</h2>
        <div className="bh-news-grid">
          <HomeCarousel kind="news" label={data.news.title} labels={labels}>
            {data.news.items.slice(0, 3).map(item => <NewsCard key={item.href} item={item} featured />)}
          </HomeCarousel>
          <div className="bh-news-list">
            {data.news.items.slice(3).map(item => <NewsCard key={item.href} item={item} />)}
          </div>
        </div>
        <div className="bh-more"><MoreLink href={data.news.href} /></div>
      </section>
      <section className="bh-container bh-partners">
        <h2 className="bh-heading">{data.partners.title}</h2>
        <HomeCarousel kind="partners" label={data.partners.title} labels={labels}>
          {data.partners.items.map(item => <div className="bh-partner" key={item.image}><img src={item.image} alt={item.alt} loading="lazy" /></div>)}
        </HomeCarousel>
      </section>
    </div>
  );
}
