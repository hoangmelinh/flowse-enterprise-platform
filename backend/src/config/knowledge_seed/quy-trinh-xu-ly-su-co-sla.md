# QT-SC-01 · Quy trình xử lý sự cố thiết bị và cam kết thời gian (SLA)

## 1. Phân loại mức độ

- Khẩn cấp (CRITICAL): có nguy cơ cho người, cháy nổ, rò rỉ hóa chất. Phải có người tiếp nhận trong 15 phút, xử lý xong trong 60 phút.
- Cao (HIGH): máy đã dừng, dây chuyền dừng theo. Xử lý xong trong 120 phút.
- Trung bình (MEDIUM): máy vẫn chạy nhưng chậm hoặc chất lượng giảm. Xử lý xong trong 240 phút.
- Thấp (LOW): máy chạy bình thường, cần theo dõi. Lên kế hoạch xử lý trong ca.

## 2. Các bước

1. Người phát hiện báo sự cố trên Flowse, gắn đúng thiết bị bằng mã QR.
2. Trưởng ca hoặc quản lý bảo trì phân công kỹ thuật viên trong thời hạn tiếp nhận.
3. Kỹ thuật viên chuyển sang Đang khắc phục khi bắt đầu làm, thực hiện LOTO nếu cần.
4. Sửa xong, kỹ thuật viên bắt buộc ghi nguyên nhân hỏng, cách đã sửa và thời gian dừng máy, đính kèm ảnh sau sửa, chuyển sang Chờ QA nghiệm thu.
5. QA/QC kiểm tra máy chạy ổn định ít nhất 10 phút, không còn tiếng kêu lạ, khu vực đã vệ sinh, rồi đóng sự cố.
6. Thiếu linh kiện: chuyển sang Chờ linh kiện; thời gian chờ linh kiện được tạm dừng tính SLA.

## 3. Quá hạn SLA

Sự cố sắp quá hạn 30 phút, Flowse tự nhắc người xử lý và quản lý. Quá hạn thì báo lên Trưởng phòng Kỹ thuật. Mỗi tháng thống kê tỷ lệ đạt SLA, MTTR và top thiết bị dừng lâu nhất.
