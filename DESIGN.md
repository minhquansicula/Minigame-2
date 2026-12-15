# DESIGN – UI/UX cho Chơi, Xếp hạng, Nhóm tôi

Bổ sung cho `docs/requirements.md`. Ưu tiên cảm giác chuyển động hơn số lượng hiệu ứng.

## Phong cách: Cat-meme sticker

Khối màu tươi, viền mực 2.5px, bóng đổ cứng (`--shadow-lift: 5px 5px 0`). Nền kem với họa tiết dấu chân mèo + sticker ảnh mèo trôi nhẹ. Tiêu đề thẻ kiểu caption meme (Anton, chữ trắng viền đen). Font: Baloo 2 (tiêu đề), Be Vietnam Pro (nội dung), Anton (meme), đều có subset tiếng Việt. Chữ trên nền màu sáng dùng màu mực `#1d1433` để đạt 4.5:1. Giao diện sáng là mặc định.

Điều hướng: laptop dùng thanh ngang trên cùng (đã bỏ sidebar trái), mobile dùng tab dưới, điện thoại ngang dùng rail.

## Token (cũ, các màu hành động giữ nguyên)

| Token | Giá trị |
| --- | --- |
| Nền tối | `#0F0F1A → #1B1B2F` + blob mờ trôi chậm |
| Nền sáng | `#FFF5F7 → #F3E8FF` |
| Trả lời / Thích | `--like #2ED47A` |
| Bỏ qua | `--nope #FF4B6E` |
| Ưu tiên | `--prio #3B9DFF` |
| Hoàn tác | `--undo #F5A524` |
| Huy chương | vàng `#FFC83D`, bạc `#C9D1E0`, đồng `#E39A5C` |
| Bo góc | card 28px, panel 24px, control 12–16px |
| Font | Be Vietnam Pro 400–800 (đóng gói local), số dùng `tabular-nums` |

Theme đổi bằng `data-theme` trên `<html>` (xem `src/styles.css`).

## Thiết bị

- Nhận diện theo khả năng: variant `mouse:` = `(hover: hover) and (pointer: fine)`, `touch:` = `(hover: none) and (pointer: coarse)`, `short:` = điện thoại ngang.
- Mobile: tab dưới 3 mục, chừa `safe-area-inset-bottom`. Laptop ≥1024px: sidebar trái. Điện thoại ngang: rail dọc, nút hai bên thẻ.
- Dùng `100dvh`. Chuyển màn: fade + trượt 10px, 220ms.

## Màn Chơi

- Thẻ rộng tối đa 420px, tỉ lệ 3:4, luôn vừa vùng hiển thị (container query `.card-frame`).
- Chồng 3 thẻ: scale 1 / 0.95 / 0.90, lệch 14px. Thẻ sau không lộ nội dung câu hỏi.
- Kéo 1:1 bằng `translate3d`, xoay `dx × 0.06` (tối đa ±15°) quanh 50% 90%.
- Commit khi kéo > 35% chiều rộng (lên: > 22% chiều cao) hoặc vận tốc > 0.6 px/ms; bay đi 340ms `cubic-bezier(.2,.8,.2,1)`; không đạt thì spring về.
- Nhãn đóng dấu + lớp màu đổi opacity theo khoảng kéo; `navigator.vibrate(10)` khi vượt ngưỡng.
- Nút: Hoàn tác (nhỏ), Bỏ qua (lớn), Ưu tiên (nhỏ), Trả lời (lớn). Nhấn 0.92, hover 1.08 chỉ khi có chuột.
- Phím: ← bỏ qua, → trả lời, ↑ ưu tiên, Z/Backspace hoàn tác, A–D/1–4 chọn đáp án, Space tạm dừng.

## Màn Xếp hạng

- Podium Top 3 (2 – 1 – 3), cột mọc lần lượt 80ms, điểm đếm từ 0.
- Mobile: danh sách từ hạng 4. Laptop: bảng đầy đủ (Hạng, Nhóm, Thành viên, Điểm, Thay đổi) + panel nhóm tôi bên phải.
- Nhóm tôi: viền accent, nhãn "Nhóm bạn", hàng ghim phía trên tab bar khi hàng thật khuất, nút "Cuộn đến nhóm tôi".
- Đổi hạng: FLIP (`layout="position"`), nháy 600ms, mũi tên + chữ (không chỉ màu). Thay đổi tính so với 1 giờ trước.
- Đồng hạng: nhóm đạt mức điểm đó sớm hơn xếp trên; trùng hoàn toàn thì cùng hạng.

## Màn Nhóm tôi

Tổng quan (hạng, tổng điểm, còn bao nhiêu điểm để lên hạng + thanh tiến độ) → chỉ số nhanh (hôm nay, chuỗi ngày, số lượt) → biểu đồ 7/30 ngày → đóng góp thành viên → lịch sử theo ngày. Laptop chia 2 cột.

## Trạng thái chung

Skeleton shimmer khi tải, banner lỗi mạng có "Thử lại" và giữ dữ liệu cũ, trạng thái rỗng có mascot + nút hành động, toast 3 giây khi đổi hạng (confetti khi lên hạng). `prefers-reduced-motion`: giảm xoay, tắt confetti, blob và hiệu ứng đếm số.

## Âm thanh

Toàn bộ SFX và nhạc nền được tổng hợp bằng Web Audio API (src/audio/), không có file âm thanh, không lo bản quyền, chạy offline. Cấu hình ở GameConfig.audio (bật/tắt, âm lượng nhạc 30% / SFX 75%, nhạc theo màn, sự kiện -> SFX).

- Nhạc: lobby 100 BPM (marimba + clap) ở màn chọn nhóm; play 124 BPM khi đang chơi, thêm lớp hi-hat 16th + tick khi còn ≤ 10 giây; chill 78 BPM ở Xếp hạng / Điểm nhóm / Câu hỏi. Chuyển nhạc có crossfade 0,6 giây.
- SFX < 0,5 giây: tap, grab, skip, accept, priority, undo, flip, select, correct, incorrect, count, go, finalTick (5 giây cuối), timeUp, jingle, fanfare, rankDown, toast.
- Âm thanh chỉ phản ứng theo trạng thái store đã ghi, không bao giờ ảnh hưởng điểm.
- Trình duyệt chặn autoplay: mở khoá ở thao tác đầu tiên (bấm hoặc gõ phím). Nút loa ở thanh điều hướng và thanh trên khi đang chơi; phím M để tắt nhanh; lưu ở localStorage (quet60:audio:v1).
