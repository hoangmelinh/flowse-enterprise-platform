-- Phòng ban phụ trách thiết bị của cả công ty (tổ bảo trì): thấy mọi máy, sự cố, lượt kiểm tra và tài liệu gắn với máy
-- trong workspace. Chỉ mở phạm vi thiết bị; công việc, người dùng, nhật ký vẫn theo phòng ban như cũ.
ALTER TABLE departments ADD COLUMN IF NOT EXISTS covers_all_assets BOOLEAN NOT NULL DEFAULT FALSE;
