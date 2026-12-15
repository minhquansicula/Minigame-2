# Trạng thái dự án

## Đã có (vòng 1: giao diện 3 màn + engine lõi)

- Engine thuần, có test: đồng hồ theo deadline (pause/resume/cộng giờ), state machine lượt chơi, tính điểm cấu hình được (điểm cố định hoặc theo độ khó, phạt sai/bỏ qua, Ưu tiên ×2), bộ bài seed cố định, xếp hạng có quy tắc đồng hạng, thống kê ngày/chuỗi/đóng góp.
- Store Zustand lưu localStorage (`quet60:game:v1`), khôi phục sau khi tải lại trang thành trạng thái tạm dừng.
- Màn Chơi: giới thiệu lượt, đếm 3-2-1, chồng 3 thẻ, kéo thả Pointer Events (trái/phải/lên), nhãn đóng dấu, lớp màu, rung, nút + phím tắt, Hoàn tác, màn câu hỏi, phản hồi đúng/sai, "+10" bay lên, tổng kết lượt.
- Màn Xếp hạng: podium Top 3, danh sách/bảng FLIP, lọc Hôm nay/Tuần này/Tất cả (lưu trên URL), hàng ghim nhóm tôi, polling 7 giây, skeleton, lỗi mạng + Thử lại, toast + confetti khi đổi hạng.
- Màn Nhóm tôi: hạng, tổng điểm, khoảng cách lên hạng, chỉ số nhanh, biểu đồ 7/30 ngày, đóng góp thành viên, lịch sử theo ngày.
- Đáp ứng: mobile (tab dưới), laptop (sidebar + bố cục 3 cột / 2 cột), điện thoại ngang (rail dọc, nút hai bên thẻ). Dark/light.

## Trang Câu hỏi (#/admin)

- Danh sách câu hỏi, tìm kiếm (không dấu), lọc theo chủ đề / độ khó / trạng thái / có lỗi, chọn nhiều để bật / tắt / xoá.
- Thêm, sửa, nhân bản, xoá (có xác nhận). Form kiểm tra lỗi trực tiếp, xem trước mặt thẻ.
- Nhập JSON (báo lỗi theo dòng, không bỏ qua âm thầm; chọn gộp hoặc thay toàn bộ), xuất JSON, tải file mẫu, khôi phục 16 câu mẫu.
- Khoá chỉnh sửa khi đang có lượt chơi. Chưa hỗ trợ CSV/XLSX.

## Giả định

- "Ưu tiên" (vuốt lên) = nhận câu hỏi với điểm ×2, tối đa 2 lần/lượt.
- "Hoàn tác" chỉ áp dụng cho thẻ vừa bỏ qua, tối đa 2 lần/lượt; câu đã trả lời không hoàn tác được.
- Chế độ quản trò: một người thao tác cho mọi nhóm trên cùng máy. Mỗi lượt bắt đầu bằng màn chọn nhóm (phím 1–9). Chỉ theo dõi theo nhóm, không có danh sách thành viên. Hết lượt quay lại màn chọn nhóm.
- Trong lúc chơi, thanh điều hướng ẩn đi để thẻ chiếm toàn màn hình (focus mode); tạm dừng hoặc hết lượt thì hiện lại.
- Không còn dữ liệu demo hay điểm giả của nhóm khác (`seedDemoHistory` / `simulateOtherTeams` = false). "Bắt đầu ván mới" xoá điểm, có xác nhận.

## Chưa làm (theo docs/requirements.md)

Host Dashboard, màn chiếu đồng bộ, quản lý/nhập ngân hàng câu hỏi (JSON/CSV/XLSX), chế độ chơi khác, combo, thẻ đặc biệt, âm thanh, 3D, lễ trao giải, bản HTML offline, test E2E Playwright, tài liệu tiếng Việt đầy đủ.
