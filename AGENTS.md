<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## JS + CSS Libraries: CDN only (bắt buộc)
- jQuery và mọi thư viện JS/CSS có bản CDN (kể cả CSS của Swiper, AOS, Font Awesome, boxicons, Plyr, tocbot, select2…) (Swiper, GSAP, AOS, Bootstrap, Slick, Owl, Magnific Popup, elevatezoom, jQuery UI, …) PHẢI load từ CDN (cdnjs.cloudflare.com / cdn.jsdelivr.net / unpkg.com / code.jquery.com) với version cố định.
- Tuyệt đối KHÔNG tải/lưu file thư viện vào `public/` hay repo. Chỉ lưu local các script riêng của site không có trên CDN.
- Icon: bắt buộc dùng Font Awesome 6 từ CDN (`https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css`), dạng `<i class="fa-solid fa-…">`. Không dùng SVG inline, file icon hay icon font local; icon custom thì thay bằng icon FA gần giống nhất. Logo và hình minh hoạ không tính là icon.

## Push GitHub: dùng tài khoản nadtech-app (bắt buộc)
- Remote nằm ở org `nadtech-app` (`https://github.com/nadtech-app/<repo>.git`). Push PHẢI bằng tài khoản `nadtech-app` (đang đăng nhập trong `gh`), KHÔNG dùng `lualua0909` (credential trong macOS keychain, không có quyền → lỗi 403).
- Repo đã cấu hình sẵn `git config --local credential.helper '!gh auth git-credential'`, nên `git push` thường là được. Nếu vẫn 403 thì push kèm credential của gh:
  `git -c credential.helper= -c credential.helper='!gh auth git-credential' push -u origin <branch>`
- Kiểm tra: `gh auth status` phải hiện active account `nadtech-app`, scope có `repo` và `workflow`.
