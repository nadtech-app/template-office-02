"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import site from "@/data/site.json";
import { Icon } from "./Icon";

type Item = { title: string; href: string; image: string; price: string | number };
type Entry = Item & { quantity: number };
const cartKey = "buffmaker3d-cart";
const empty: Entry[] = [];
let lastValue: string | null = null;
let snapshot = empty;
const subscribers = new Set<() => void>();

function subscribe(callback: () => void) {
  subscribers.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    subscribers.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function readCart() {
  let value: string | null;
  try {
    value = localStorage.getItem(cartKey);
  } catch {
    return snapshot;
  }
  if (value !== lastValue) {
    lastValue = value;
    try {
      const parsed: unknown = value ? JSON.parse(value) : empty;
      snapshot = Array.isArray(parsed) ? parsed.filter((item): item is Entry =>
        item && typeof item.title === "string" && typeof item.href === "string" && typeof item.image === "string" &&
        (typeof item.price === "number" || typeof item.price === "string") &&
        Number.isSafeInteger(item.quantity) && item.quantity > 0
      ) : empty;
    } catch {
      snapshot = empty;
    }
  }
  return snapshot;
}

function saveCart(entries: Entry[]) {
  snapshot = entries;
  try {
    const value = JSON.stringify(entries);
    localStorage.setItem(cartKey, value);
    lastValue = value;
  } catch {
    // The cart remains usable in memory when the browser blocks storage.
  }
  subscribers.forEach((callback) => callback());
}

function useCart() {
  return useSyncExternalStore(subscribe, readCart, () => empty);
}

export function CartLink() {
  const count = useCart().reduce((total, item) => total + item.quantity, 0);
  return <a className="bm-cart-link bm-tool" href="/gio-hang.html" aria-label={`Giỏ hàng (${count})`}><Icon name="cart-shopping" /><span>{count}</span></a>;
}

export function AddToCart({ item, quantity = 1, className, disabled, buyNow, children }: {
  item: Item; quantity?: number; className?: string; disabled?: boolean; buyNow?: boolean; children?: ReactNode;
}) {
  const router = useRouter();
  function add() {
    const current = readCart();
    const match = current.find((entry) => entry.href === item.href && entry.title === item.title);
    saveCart(match
      ? current.map((entry) => entry === match ? { ...entry, quantity: entry.quantity + quantity } : entry)
      : [...current, { ...item, quantity }]);
    if (buyNow) router.push("/gio-hang.html");
    else window.dispatchEvent(new CustomEvent("bm:added", { detail: item.title }));
  }

  return <button type="button" className={className} disabled={disabled} onClick={add}>{children ?? "Thêm vào giỏ hàng"}</button>;
}

export function BookingButton({ children, className }: { children: ReactNode; className?: string }) {
  return <button type="button" className={className} onClick={() => {
    const dialog = document.getElementById("bm-booking");
    if (dialog instanceof HTMLDialogElement && !dialog.open) dialog.showModal();
  }}>{children}</button>;
}

export function emailForm(event: FormEvent<HTMLFormElement>, subject: string, extra = "") {
  event.preventDefault();
  const fields = [...new FormData(event.currentTarget)].map(([label, value]) => `${label}: ${value}`).join("\n");
  window.location.href = `mailto:${site.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fields + extra)}`;
}

const toPrice = (price: Item["price"]) => typeof price === "number" ? price : Number(price.replace(/\D/g, ""));
const formatPrice = (value: number) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);

export function Cart() {
  const items = useCart();
  const [invoice, setInvoice] = useState(false);
  const total = items.reduce((sum, item) => sum + toPrice(item.price) * item.quantity, 0);
  return <div className="bm-cart-page">
    <div className="bm-cart-crumb"><Link href="/">Trang chủ</Link> <span>›</span> Giỏ hàng</div>
    <div className="bm-width bm-cart-content">
      <h1>{items.length ? "Giỏ hàng của bạn" : "Giỏ hàng rỗng"}</h1>
      {items.length ? <div className="bm-cart-filled">
        <div>
          <p>Có {items.reduce((count, item) => count + item.quantity, 0)} sản phẩm trong giỏ hàng</p>
          {items.map((item, index) => <div key={`${item.href}-${item.title}`} className="bm-cart-row">
            <a href={item.href}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image} alt="" />
            </a>
            <a href={item.href}>{item.title}</a>
            <input aria-label={`Số lượng ${item.title}`} type="number" min={1} value={item.quantity} onChange={(event) => {
              const quantity = event.currentTarget.valueAsNumber;
              if (Number.isInteger(quantity) && quantity > 0) saveCart(items.map((entry, i) => i === index ? { ...entry, quantity } : entry));
            }} />
            <strong>{toPrice(item.price) ? formatPrice(toPrice(item.price) * item.quantity) : "Liên hệ"}</strong>
            <button type="button" onClick={() => saveCart(items.filter((_, i) => i !== index))} aria-label={`Xóa ${item.title}`}><Icon name="xmark" /></button>
          </div>)}
          <div className="bm-cart-summary">
            <p><span>Tổng tiền sản phẩm</span><strong>{total ? formatPrice(total) : "Liên hệ"}</strong></p>
            <p><span>Phí vận chuyển</span><span>Xác nhận qua email</span></p>
          </div>
          <a href="/san-pham.html">Tiếp tục mua hàng →</a>
        </div>
        <form className="bm-form" onSubmit={(event) => emailForm(event, "Đặt hàng BuffMaker 3D", "\n\n" + items.map((item) => `${item.quantity} × ${item.title}`).join("\n") + "\n" + formatPrice(total))}>
          <h2>Thông tin liên hệ</h2>
          <div className="bm-form-pair">
            <input name="Họ và tên" aria-label="Họ và tên" placeholder="Họ và tên (*)" autoComplete="name" required />
            <input name="Số điện thoại" aria-label="Số điện thoại" placeholder="Số điện thoại (*)" type="tel" autoComplete="tel" required />
          </div>
          <textarea name="Ghi chú" aria-label="Ghi chú" placeholder="Ghi chú (Không bắt buộc)" rows={2} />
          <h2>Địa chỉ giao hàng</h2>
          <div className="bm-form-pair">
            <input name="Tỉnh/Thành phố" aria-label="Tỉnh/Thành phố" placeholder="Tỉnh/Thành phố (*)" autoComplete="address-level1" required />
            <input name="Phường/Xã" aria-label="Phường/Xã" placeholder="Phường/Xã (*)" autoComplete="address-level3" required />
          </div>
          <input name="Địa chỉ" aria-label="Địa chỉ" placeholder="Số nhà, Tên đường (*)" autoComplete="street-address" required />
          <fieldset className="bm-cart-payment">
            <legend>Hình thức thanh toán</legend>
            <label><input type="radio" name="Hình thức thanh toán" value="Thanh toán tiền mặt (COD)" defaultChecked /> Thanh toán tiền mặt (COD)</label>
            <label><input type="radio" name="Hình thức thanh toán" value="Chuyển khoản ngân hàng" /> Chuyển khoản ngân hàng</label>
          </fieldset>
          <label><input type="checkbox" checked={invoice} onChange={(event) => setInvoice(event.currentTarget.checked)} /> Xuất hóa đơn Công ty</label>
          {invoice && <>
            <input name="Tên Công ty" aria-label="Tên Công ty" placeholder="Tên Công ty" required />
            <input name="Mã số thuế" aria-label="Mã số thuế" placeholder="Mã số thuế" required />
            <input name="Địa chỉ Công ty" aria-label="Địa chỉ Công ty" placeholder="Địa chỉ Công ty" required />
          </>}
          <button className="bm-green" type="submit">Đặt hàng qua email</button>
        </form>
      </div> : <div className="bm-cart-empty">
        <Icon name="cart-circle-xmark" /><p>Hiện tại, Giỏ hàng của bạn đang trống.</p>
        <Link className="bm-green" href="/">Tiếp tục mua hàng →</Link>
      </div>}
    </div>
  </div>;
}
