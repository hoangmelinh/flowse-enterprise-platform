const FAQ_ITEMS = [
    {
        q: 'Xuống xưởng mất sóng thì có dùng được không?',
        a: 'Được. Bạn vẫn xem hồ sơ máy đã mở, chấm kiểm tra và báo sự cố kèm ảnh. Có mạng lại, ứng dụng tự gửi lên, không phải nhập lại.',
    },
    {
        q: 'Thợ sửa xong có tự đóng sự cố được không?',
        a: 'Không. Thợ gửi nghiệm thu kèm nguyên nhân, cách sửa và ảnh máy sau khi sửa. Một người khác, QA hoặc quản đốc, xem rồi mới đóng. Người không được giao việc cũng không bấm hộ được. Việc đi theo quy trình thì kéo thẻ sang cột Xong cũng phải do quản lý duyệt.',
    },
    {
        q: 'Sửa xong mà máy hỏng lại thì sao?',
        a: 'Trong 24 giờ sau khi đóng, người báo sự cố hoặc quản lý mở lại đúng sự cố đó kèm lý do, nên lịch sử lỗi của máy không bị đứt đoạn.',
    },
    {
        q: 'Trợ lý AI của Flowse biết gì về nhà máy của tôi?',
        a: 'AI đọc quy trình, sổ tay máy bạn nạp vào và lịch sử các lần sửa trước, rồi trả lời kèm nguồn để bạn kiểm tra. Không có trong tài liệu thì AI nói là chưa tìm thấy, không tự bịa.',
    },
    {
        q: 'AI có tự duyệt phiếu hay đổi quyền không?',
        a: 'Không. AI chỉ gợi ý cách sửa, soạn nháp và xem trước ảnh nghiệm thu có khớp sự cố không. Mọi quyết định vẫn do người có thẩm quyền bấm duyệt.',
    },
    {
        q: 'Hai người cùng sửa một việc thì sao?',
        a: 'Flowse không âm thầm ghi đè. Ai lưu sau sẽ được báo việc vừa được người khác cập nhật, xem bản mới rồi mới sửa tiếp. Mọi thay đổi đều ghi lại ai sửa gì, lúc nào.',
    },
];

export default function FaqSection() {
    return (
        <section
            className="section"
            id="faq"
            style={{ ['--hm' as string]: 2 }}
            aria-labelledby="faq-h"
        >
            <div className="wrap">
                <div className="grid grid--top">
                    <div className="span-5 split-col">
                        <div className="section-head">
                            <h2 id="faq-h">
                                Câu hỏi thường gặp. <span className="muted">Cách Flowse vận hành thực tế.</span>
                            </h2>
                            <p>
                                Những điều quản lý và thợ hay hỏi trước khi dùng Flowse.
                            </p>
                        </div>

                        <div
                            className="ui ui-panel fl-faq-spec"
                            role="img"
                            aria-label="Ba cam kết của Flowse khi dùng ở xưởng"
                        >
                            <div className="fl-faq-spec__row">
                                <span className="fl-faq-spec__id">
                                    <img src="/assets/icons/ui-smartphone.svg" alt="" width={24} height={24} loading="lazy" />
                                    Mất sóng vẫn báo được
                                </span>
                                <span className="fl-faq-spec__val">tự gửi khi có mạng</span>
                            </div>
                            <div className="fl-faq-spec__row">
                                <span className="fl-faq-spec__id">
                                    <img src="/assets/icons/ui-refresh-cw.svg" alt="" width={24} height={24} loading="lazy" />
                                    Không ghi đè dữ liệu
                                </span>
                                <span className="fl-faq-spec__val">báo khi bị trùng</span>
                            </div>
                            <div className="fl-faq-spec__row">
                                <span className="fl-faq-spec__id">
                                    <img src="/assets/icons/ui-shield-check.svg" alt="" width={24} height={24} loading="lazy" />
                                    Nhắc hạn xử lý
                                </span>
                                <span className="fl-faq-spec__val">ngừng khi chờ vật tư</span>
                            </div>
                        </div>
                    </div>

                    <div className="faq span-6 start-7">
                        {FAQ_ITEMS.map((item) => (
                            <div key={item.q} className="faq__item">
                                <h3>{item.q}</h3>
                                <p>{item.a}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
