import Link from "next/link";
import site from "@/data/site.json";
import { Icon } from "./Icon";

const benefitIcons = ["truck-fast", "memo-circle-check", "arrow-rotate-right", "shield-check"] as const;
const footerLinks: Record<string, string> = {
  "Giới thiệu": "/gioi-thieu-1318c.html",
  "Liên hệ": "/lien-he.html",
  "Hướng dẫn mua hàng": "/san-pham.html",
};

export function Footer() {
  return <footer className="bm-footer">
    <div className="bm-width">
      <div className="bm-benefits">{site.benefits.map((benefit, index) => <div key={benefit.title}>
        <div className="bm-benefit-icon"><Icon name={benefitIcons[index]} /></div>
        <div><h2>{benefit.title}</h2><p>{benefit.description}</p></div>
      </div>)}</div>
      <div className="bm-footer-grid">
        <div>
          <Link className="bm-footer-logo" href="/">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={site.logo} alt="BuffMaker 3D" width={250} height={60} />
          </Link>
          <p>{site.footerDescription}</p>
          <div className="bm-social">
            <a href={site.contact.facebook} aria-label="Facebook"><Icon name="facebook-f" /></a>
          </div>
        </div>
        {site.footerGroups.map((group) => <div key={group.title}>
          <h2>{group.title}</h2>
          <ul>{group.links.map((label) => <li key={label}><a href={footerLinks[label] ?? `mailto:${site.contact.email}?subject=${encodeURIComponent(label)}`}>{label}</a></li>)}</ul>
        </div>)}
        <div>
          <h2>Liên hệ &amp; Tư vấn</h2>
          <address>
            <p><Icon name="phone" /> Hotline <a href={`tel:${site.contact.phone}`}>{site.contact.phoneDisplay}</a></p>
            <p><Icon name="envelope" /> Email <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></p>
            <p><Icon name="location-dot" /> <a href={site.contact.map}>Mở Google Maps</a></p>
          </address>
        </div>
      </div>
    </div>
    <div className="bm-credit">Copyright© 2026 · <a href={site.credit.href}>{site.credit.title}</a> {" · "}<a href="https://maps.app.goo.gl/nGjwQy53cUoebNkU9">Google Maps</a></div>
  </footer>;
}
