"use client";

import { useEffect, useState } from "react";
import site from "@/data/site.json";
import { Icon } from "./Icon";
import { BookingButton, emailForm } from "./StoreControls";

export function FloatingControls() {
  const [scrolled, setScrolled] = useState(false);
  const [added, setAdded] = useState("");
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    function onAdd(event: Event) {
      setAdded((event as CustomEvent<string>).detail);
      clearTimeout(timeout);
      timeout = setTimeout(() => setAdded(""), 3500);
    }
    function onScroll() { setScrolled(window.scrollY > 420); }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("bm:added", onAdd);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("bm:added", onAdd);
    };
  }, []);

  return <>
    <a href={site.contact.zalo} className="bm-zalo" aria-label="Liên hệ qua Zalo">Zalo</a>
    {scrolled && <button type="button" className="bm-back-top" aria-label="Về đầu trang" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}><Icon name="chevron-up" /></button>}
    <BookingButton className="bm-mobile-booking"><Icon name="calendar-lines" />Tư vấn miễn phí</BookingButton>
    <div className="bm-fixed-contact">
      <a href={`tel:${site.contact.phone}`}><span className="bm-contact-icon"><Icon name="phone-volume-solid" /></span><span><small>Hotline tư vấn</small><strong>{site.contact.phoneDisplay}</strong></span></a>
      <BookingButton><span className="bm-contact-icon"><Icon name="memo-circle-check" /></span><span><small>Đăng ký tư vấn</small><strong>Gửi yêu cầu</strong></span></BookingButton>
    </div>
    {added && <div className="bm-toast" role="status">Đã thêm {added} vào <a href="/gio-hang.html">giỏ hàng</a>.</div>}
    <dialog id="bm-booking" className="bm-booking" onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div>
        <form method="dialog" className="bm-booking-close"><button type="submit" className="bm-tool" aria-label="Đóng"><Icon name="xmark" /></button></form>
        <h2><Icon name="calendar-day" /> {site.consultation.title}</h2>
        <form className="bm-form" onSubmit={(event) => emailForm(event, site.consultation.title)}>
          <input name="Họ và tên" placeholder={site.consultation.name} aria-label="Họ và tên" autoComplete="name" required />
          <input name="Điện thoại" type="tel" placeholder={site.consultation.phone} aria-label="Điện thoại" autoComplete="tel" required />
          <textarea name="Ghi chú" placeholder={site.consultation.message} aria-label="Ghi chú" rows={4} />
          <button type="submit" className="bm-green"><Icon name="calendar-day" /> {site.consultation.submit}</button>
        </form>
        <a className="bm-booking-phone" href={`tel:${site.contact.phone}`}><Icon name="phone-volume-solid" /> {site.contact.phoneDisplay}</a>
      </div>
    </dialog>
  </>;
}
