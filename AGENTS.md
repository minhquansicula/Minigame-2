# QUẸT 60 – hướng dẫn cho agent

- Nghiệp vụ: `docs/requirements.md`. Đặc tả UI/UX bổ sung (3 màn Chơi / Xếp hạng / Nhóm tôi): `DESIGN.md`.
- Stack: Vite 6 + React 19 + TypeScript + Tailwind CSS v4 + Motion + Zustand. Test: Vitest.
- Lệnh: `npm run dev`, `npm run build`, `npm run test`, `npm run typecheck`.

## Skills dự án (`.agents/skills/`)

| Skill | Dùng khi |
| --- | --- |
| `vercel-react-best-practices` | Viết/sửa component React (rerender, refs cho giá trị tạm thời, bundle) |
| `vercel-composition-patterns` | Thiết kế API component (compound components, tránh boolean props, React 19 `ref` prop) |
| `building-components` | Accessibility, design tokens, data attributes |
| `ui-ux-pro-max` | Chọn style/màu/font, checklist UX trước khi giao (`python .agents/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain ux`) |
| `web-design-guidelines` | Review UI theo Web Interface Guidelines |
| `vercel-react-view-transitions` | Chỉ khi chuyển sang React canary; hiện dùng Motion cho chuyển màn |
| `agent-browser` | Chụp màn hình, kiểm thử trên trình duyệt (viewport 390×844 rồi 1440×900) |
| `before-and-after` | Đính ảnh trước/sau vào PR |
| `find-skills` | Tìm thêm skill |

## Chủ đề mèo meme

- Ảnh mèo: `public/cats/*.webp` (Wikimedia Commons, CC BY/BY-SA/CC0). Tải lại: `node scripts/fetch-cats.mjs` rồi `node scripts/optimize-cats.mjs`.
- Ghi công tác giả: `src/data/cats.credits.json`, hiển thị qua nút (i) "Nguồn ảnh mèo". Không xoá phần này khi còn dùng ảnh CC BY-SA.
- Ảnh gắn qua cấu hình: `Category.image`, `Team.avatar`, `GameConfig.mascot`.

## Quy tắc

- Không hardcode nội dung/luật chơi trong component: mọi giá trị nằm ở `src/config/preset.ts` (`GameConfig`).
- Logic điểm, thời gian, xếp hạng là hàm thuần trong `src/engine/` và có test.
- Animation chỉ dùng `transform`/`opacity`; giá trị thay đổi mỗi frame đi qua motion value hoặc ref, không qua state.
- Animation không bao giờ cộng điểm; store ghi điểm đúng một lần.
