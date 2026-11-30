// Font Awesome Free 6 (loaded from cdnjs in layout.tsx); Pro-only glyphs of the source mapped to the closest free icon.
const icons = {
  "phone-volume-solid": "fa-solid fa-phone-volume",
  xmark: "fa-solid fa-xmark",
  "memo-circle-check": "fa-solid fa-clipboard-check",
  "arrow-rotate-right": "fa-solid fa-arrow-rotate-right",
  bars: "fa-solid fa-bars",
  "calendar-day": "fa-solid fa-calendar-day",
  "calendar-lines": "fa-regular fa-calendar-days",
  "cart-circle-xmark": "fa-solid fa-cart-arrow-down",
  "cart-shopping": "fa-solid fa-cart-shopping",
  "chevron-down": "fa-solid fa-chevron-down",
  "chevron-up": "fa-solid fa-chevron-up",
  envelope: "fa-solid fa-envelope",
  "facebook-f": "fa-brands fa-facebook-f",
  "location-dot": "fa-solid fa-location-dot",
  "magnifying-glass": "fa-solid fa-magnifying-glass",
  phone: "fa-solid fa-phone",
  "shield-check": "fa-solid fa-shield-halved",
  "truck-fast": "fa-solid fa-truck-fast",
} as const;

export function Icon({ name }: { name: keyof typeof icons }) {
  return <i className={`bm-icon ${icons[name]}`} aria-hidden="true" />;
}
