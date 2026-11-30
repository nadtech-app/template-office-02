"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import { emailForm } from "./StoreControls";

export function ContactForm() {
  return (
    <form className="ed-contact-form" onSubmit={(event) => emailForm(event, "Thông tin liên hệ")}>
      <h2>Thông tin liên hệ</h2>
      <p>Nếu bạn có bất kỳ câu hỏi nào, vui lòng liên hệ với chúng tôi:</p>
      <div className="ed-form-row">
        <label><span>Họ và tên <b>*</b></span><input name="Họ và tên" required autoComplete="name" placeholder=" " maxLength={100} /></label>
        <label><span>Số điện thoại <b>*</b></span><input name="Số điện thoại" type="tel" required autoComplete="tel" placeholder=" " maxLength={30} /></label>
      </div>
      <label><span>Email <b>*</b></span><input name="Email" type="email" required autoComplete="email" placeholder=" " maxLength={100} /></label>
      <label><span>Nội dung liên hệ <b>*</b></span><textarea name="Nội dung liên hệ" required placeholder=" " maxLength={2000} /></label>
      <button type="submit">➤ &nbsp;Gửi ngay</button>
    </form>
  );
}

const reactions = [
  { label: "Thích", icon: "😄", value: 5 },
  { label: "Bình thường", icon: "🙂", value: 4 },
  { label: "Không thích", icon: "☹️", value: 3 },
];

export function ArticleRating({ path, rating, votes }: { path: string; rating: string; votes: number }) {
  const [vote, setVote] = useState(0);
  const key = `buffmaker-rating:${path}`;

  useEffect(() => {
    try {
      const stored = Number(localStorage.getItem(key));
      if (!reactions.some(({ value }) => value === stored)) return;
      const frame = requestAnimationFrame(() => setVote(stored));
      return () => cancelAnimationFrame(frame);
    } catch {
      // Storage can be disabled in private or embedded browsing contexts.
    }
  }, [key]);

  const total = votes + Number(Boolean(vote));
  const average = vote ? ((Number(rating) * votes + vote) / total).toFixed(1) : rating;

  return (
    <section className="ed-rating" aria-label="Bình chọn bài viết">
      <div className="ed-rating-score" aria-live="polite">
        <strong>{average}</strong>
        <div><span aria-hidden="true">★★★★★</span><p>{total} lượt bình chọn</p></div>
      </div>
      <p>Bạn có thích bài viết này không?</p>
      <div className="ed-reactions">
        {reactions.map(({ label, icon, value }) => (
          <button key={value} type="button" aria-pressed={vote === value} onClick={() => {
            setVote(value);
            try {
              localStorage.setItem(key, String(value));
            } catch {
              // Keep the current vote visible when it cannot be persisted.
            }
          }}>
            <span aria-hidden="true">{icon}</span>{label}
          </button>
        ))}
      </div>
    </section>
  );
}

export function ShareLinks({ title }: { title: string }) {
  const services = [
    ["Facebook", "f", "https://www.facebook.com/sharer/sharer.php?u="],
    ["Pinterest", "p", "https://pinterest.com/pin/create/button/?url="],
    ["X", "𝕏", "https://twitter.com/intent/tweet?url="],
    ["LinkedIn", "in", "https://www.linkedin.com/sharing/share-offsite/?url="],
  ];
  return (
    <div className="ed-share">
      <strong>Chia sẻ:</strong>
      {services.map(([label, glyph, endpoint]) => (
        <button key={label} type="button" aria-label={`Chia sẻ trên ${label}`} onClick={() => {
          const url = new URL(endpoint + encodeURIComponent(window.location.href));
          if (label === "X") url.searchParams.set("text", title);
          window.open(url, "_blank", "noopener,noreferrer");
        }}>{label === "Facebook" ? <Icon name="facebook-f" /> : glyph}</button>
      ))}
    </div>
  );
}
