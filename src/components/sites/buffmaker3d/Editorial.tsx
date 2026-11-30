/* eslint-disable @next/next/no-img-element -- Source assets are already sized and optimized locally. */
import Link from "next/link";
import editorial from "@/data/editorial.json";
import site from "@/data/site.json";
import { ArticleRating, ContactForm, ShareLinks } from "./EditorialControls";
import { Icon } from "./Icon";
import "./editorial.css";

type Breadcrumb = { label: string; href: string };
type NewsCard = { title: string; image: string; href: string; date: string; datetime: string; desc: string };
type Page = {
  kind: string;
  title: string;
  breadcrumbs: Breadcrumb[];
  article?: string;
  cards?: NewsCard[];
  recent?: NewsCard[];
  date?: string;
  datetime?: string;
  banner?: string;
  avatar?: string;
  rating?: string;
  votes?: number;
};

const pages: Record<string, Page> = editorial;
const authorHref = "/author/buffmaker3d-91r.html";

function BreadCrumbs({ items }: { items: Breadcrumb[] }) {
  return (
    <nav className="ed-crumbs ed-container" aria-label="Đường dẫn">
      <ol>{items.map(({ label, href }, index) => (
        <li key={label}>{index === items.length - 1 ? <span aria-current="page">{label}</span> : <Link href={href}>{label}</Link>}</li>
      ))}</ol>
    </nav>
  );
}

function NewsGrid({ cards, author = false }: { cards: NewsCard[]; author?: boolean }) {
  return (
    <div className={author ? "ed-news-grid ed-author-grid" : "ed-news-grid"}>
      {cards.map((card) => (
        <article className="ed-card" key={card.href}>
          <Link className="ed-thumbnail" href={card.href} aria-label={card.title}>
            <img src={card.image} alt="" loading="lazy" />
            {card.date && <time dateTime={card.datetime}><Icon name="calendar-lines" /> {card.date}</time>}
          </Link>
          <div className="ed-card-copy">
            <h3><Link href={card.href}>{card.title}</Link></h3>
            {card.desc && <p>{card.desc}</p>}
            <Link className="ed-card-action" href={card.href}>Xem chi tiết &nbsp;→</Link>
          </div>
        </article>
      ))}
    </div>
  );
}

function Author({ avatar, feature = false }: { avatar: string; feature?: boolean }) {
  const { facebook, zalo } = site.contact;
  return (
    <div className={feature ? "ed-author ed-author-feature" : "ed-author"}>
      <img src={avatar} alt="" loading="lazy" />
      <div>
        {feature ? <h1>BuffMaker3D</h1> : <Link href={authorHref}>BuffMaker3D</Link>}
        <p>Content</p>
        {feature && <p className="ed-author-social"><a href={facebook}>Facebook</a><a href={zalo}>Zalo</a></p>}
      </div>
      {!feature && <p className="ed-author-social"><span>Kết nối với mình qua</span><a href={facebook}>Facebook</a><a href={zalo}>Zalo</a></p>}
    </div>
  );
}

function Post({ page, path }: { page: Page; path: string }) {
  return (
    <>
      <div className="ed-post-layout">
        <article>
          <h1 className="ed-article-title">{page.title}</h1>
          <p className="ed-meta">
            <Link href="/tin-tuc.html">Tin tức</Link>
            <span>Tác giả: <Link href={authorHref}>BuffMaker3D</Link></span>
            <time dateTime={page.datetime}>{page.date}</time>
          </p>
          <ArticleBody html={page.article} />
          {page.avatar && <Author avatar={page.avatar} />}
          <ArticleRating path={path} rating={page.rating || "0"} votes={page.votes || 0} />
          <ShareLinks title={page.title} />
        </article>
        <aside className="ed-recent">
          {page.banner && <img className="ed-article-banner" src={page.banner} alt="" />}
          <h2>Tin tức mới</h2>
          <div className="ed-recent-list">
            {page.recent?.map((item) => (
              <Link href={item.href} className="ed-recent-card" key={item.href}>
                <img src={item.image} alt="" loading="lazy" />
                <div><h3>{item.title}</h3><time dateTime={item.datetime}><Icon name="calendar-lines" /> {item.date}</time></div>
              </Link>
            ))}
          </div>
        </aside>
      </div>
      {!!page.cards?.length && (
        <section className="ed-related">
          <h2 className="ed-page-title">Bài viết liên quan</h2>
          <NewsGrid cards={page.cards} />
        </section>
      )}
    </>
  );
}

function ArticleBody({ html }: { html?: string }) {
  // The extraction allowlist strips scripts, embeds, event handlers, and styles.
  return <div className="ed-prose" dangerouslySetInnerHTML={{ __html: html || "" }} />;
}

function ContactPage() {
  const { contact } = site;
  const mapQuery = new URL(contact.map).searchParams.get("query") || "";
  return (
    <>
      <div className="ed-contact">
        <dl className="ed-contact-info">
          <div><dt><span aria-hidden="true"><Icon name="location-dot" /></span>Địa chỉ</dt><dd><a href={contact.map}>Mở Google Maps</a></dd></div>
          <div><dt><span aria-hidden="true"><Icon name="phone" /></span>Hotline</dt><dd><a href={`tel:${contact.phone}`}>{contact.phoneDisplay}</a></dd></div>
          <div><dt><span aria-hidden="true"><Icon name="envelope" /></span>Email</dt><dd><a href={`mailto:${contact.email}`}>{contact.email}</a></dd></div>
          <div><dt><span aria-hidden="true">◷</span>Zalo</dt><dd><a href={contact.zalo}>Liên hệ qua Zalo</a></dd></div>
        </dl>
        <ContactForm />
      </div>
      <iframe className="ed-map" title="Vị trí NAD trên Google Maps" src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
    </>
  );
}

export default function Editorial({ path }: { path: string }) {
  const page = pages[path];
  if (!page) return null;

  return (
    <div className="ed-shell">
      <BreadCrumbs items={page.breadcrumbs} />
      <div className="ed-container ed-main">
        {page.kind === "post" && <Post page={page} path={path} />}
        {page.kind === "article" && (
          <article className="ed-article">
            <h1 className="ed-article-title">{page.title}</h1>
            <ArticleBody html={page.article} />
            <ShareLinks title={page.title} />
          </article>
        )}
        {page.kind === "news" && (
          <><h1 className="ed-page-title">{page.title}</h1><NewsGrid cards={page.cards || []} /></>
        )}
        {page.kind === "author" && (
          <>
            {page.avatar && <Author avatar={page.avatar} feature />}
            <h2 className="ed-page-title">Bài viết liên quan</h2>
            <NewsGrid cards={page.cards || []} author />
          </>
        )}
        {page.kind === "contact" && (
          <><h1 className="ed-page-title">{page.title}</h1><ContactPage /></>
        )}
      </div>
    </div>
  );
}
