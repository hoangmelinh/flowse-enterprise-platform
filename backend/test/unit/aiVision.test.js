// Unit test cho phần đọc kết quả model ảnh (không gọi NVIDIA). Chạy riêng: node --test test/unit/aiVision.test.js
import { test } from "node:test";
import assert from "node:assert/strict";
import { interpretVision } from "../../src/services/aiVisionService.js";

const out = (o) => "```json\n" + JSON.stringify({ mo_ta: "Tủ điện, đèn OVER LOAD sáng", bo_phan: ["Tủ điện"], chu_doc_duoc: ["OVER LOAD"], quality: "GOOD", match: "MATCH", thay_hu_hong: true, ly_do: "Khớp", do_tin_cay: 95, ...o }) + "\n```";

test("ảnh khớp và rõ thì VERIFIED, kèm chữ đọc được", () => {
  const r = interpretVision(out({}));
  assert.equal(r.status, "VERIFIED");
  assert.equal(r.score, 95);
  assert.ok(r.tags.includes("Đọc được: OVER LOAD"));
  assert.ok(r.tags.includes("Thấy dấu hiệu hư hỏng"));
});

test("ảnh khác thiết bị, mờ, không liên quan hoặc chưa rõ đều là WARNING", () => {
  assert.ok(interpretVision(out({ match: "MISMATCH" })).tags.includes("Lệch thiết bị"));
  assert.ok(interpretVision(out({ quality: "BLURRY" })).tags.includes("Ảnh mờ"));
  assert.ok(interpretVision(out({ quality: "UNRELATED", match: "MATCH" })).tags.includes("Ảnh không liên quan"));
  assert.equal(interpretVision(out({ match: "UNCLEAR" })).status, "WARNING");
  assert.equal(interpretVision(out({ quality: "WEIRD" })).status, "WARNING");
});

test("điểm bị kẹp 0-100; không phải JSON thì ném lỗi để service gắn cờ", () => {
  assert.equal(interpretVision(out({ do_tin_cay: 250 })).score, 100);
  assert.equal(interpretVision(out({ do_tin_cay: "abc" })).score, null);
  assert.throws(() => interpretVision("xin lỗi, tôi không xem được ảnh"));
});
