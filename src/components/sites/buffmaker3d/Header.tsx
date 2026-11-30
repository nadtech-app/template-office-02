"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import site from "@/data/site.json";
import { Icon } from "./Icon";
import { BookingButton, CartLink } from "./StoreControls";

type NavItem = { title: string; href: string; children?: NavItem[] };

function Menu({ items, level = 0 }: { items: NavItem[]; level?: number }) {
  return <ul className={level ? "bm-submenu" : "bm-menu"}>
    {items.map((item) => <MenuItem key={item.title} item={item} level={level} />)}
  </ul>;
}

function MenuItem({ item, level }: { item: NavItem; level: number }) {
  const [expanded, setExpanded] = useState(false);
  return <li className={expanded ? "is-expanded" : undefined}>
    <div className="bm-menu-item">
      <a href={item.title === "Dịch vụ" ? "/#dich-vu" : item.href}>{item.title}</a>
      {item.children && <button type="button" aria-label={`Mở danh mục ${item.title}`} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}><Icon name="chevron-down" /></button>}
    </div>
    {item.children && <Menu items={item.children} level={level + 1} />}
  </li>;
}

export function Header() {
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenu(false);
        setSearch(false);
      }
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);

  return <header className="bm-header">
    <div className="bm-width bm-header-row">
      <button type="button" className="bm-tool bm-toggle" aria-label="Mở menu" aria-controls="bm-primary-nav" aria-expanded={menu} onClick={() => setMenu(!menu)}><Icon name="bars" /></button>
      <Link className="bm-logo" href="/" aria-label="BuffMaker 3D · Trang chủ">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={site.logo} alt="BuffMaker 3D" width={250} height={60} />
      </Link>
      {menu && <button type="button" className="bm-menu-shade" aria-label="Đóng menu" onClick={() => setMenu(false)} />}
      <nav id="bm-primary-nav" className={`bm-nav${menu ? " is-open" : ""}`} aria-label="Điều hướng chính" onClick={(event) => { if ((event.target as HTMLElement).closest("a")) setMenu(false); }}>
        <Menu items={site.nav} />
      </nav>
      <div className="bm-header-actions">
        <button type="button" className="bm-tool" onClick={() => { setSearch(true); setMenu(false); }} aria-label="Tìm kiếm" aria-expanded={search}><Icon name="magnifying-glass" /></button>
        <CartLink />
        <BookingButton className="bm-green bm-desktop-booking"><Icon name="calendar-lines" /> Tư vấn miễn phí</BookingButton>
      </div>
    </div>
    {search && <div className="bm-search-panel">
      <button type="button" className="bm-tool bm-search-close" aria-label="Đóng tìm kiếm" onClick={() => setSearch(false)}><Icon name="xmark" /></button>
      <div className="bm-search-content">
        <form action="/search/" role="search">
          <input ref={(input) => input?.focus()} name="s" type="search" aria-label="Tìm kiếm sản phẩm" placeholder="Tìm kiếm..." required />
          <button type="submit" className="bm-green"><Icon name="magnifying-glass" /> Tìm kiếm</button>
        </form>
        <div className="bm-search-suggestions">
          <Link href="/search/?s=Máy+in+3D" onClick={() => setSearch(false)}>Máy in 3D</Link>
          <Link href="/search/?s=Nhựa+in" onClick={() => setSearch(false)}>Nhựa in</Link>
        </div>
      </div>
    </div>}
  </header>;
}
