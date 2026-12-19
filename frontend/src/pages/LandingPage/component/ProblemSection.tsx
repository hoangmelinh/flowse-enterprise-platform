const PROBLEMS = [
    {
        tag: '01 · Việc rải rác',
        pain: 'Việc nằm khắp tin nhắn, Excel và sổ tay',
        body: 'Sự cố báo qua điện thoại, phiếu vật tư trên giấy, kế hoạch ở file riêng. Muốn biết việc đang ở đâu, quản lý phải gọi hỏi từng người.',
        fix: 'Một workspace chung cho văn phòng và xưởng. Việc, sự cố, phiếu duyệt nằm một chỗ, ai cũng thấy ai đang giữ việc.',
    },
    {
        tag: '02 · Quy trình nhiều bước',
        pain: 'Quên một bước là sai, kẹt một chỗ là trễ',
        body: 'Báo hỏng, phân loại, sửa, xin vật tư, nghiệm thu, đóng: mỗi bước qua tay một người. Bỏ sót một bước hay duyệt nhầm người là chuyện thường ngày.',
        fix: 'Flowse dẫn từng bước theo quy trình của nhà máy, bắt ghi đủ thông tin, chỉ đúng người mới được duyệt và nhắc trước khi trễ hạn.',
    },
    {
        tag: '03 · Kinh nghiệm thất lạc',
        pain: 'Cách sửa máy nằm trong đầu thợ lâu năm',
        body: 'Máy hỏng lại đúng kiểu cũ nhưng thợ mới không biết lần trước đã làm gì. SOP có đấy nhưng không ai kịp lật giữa ca.',
        fix: 'Trợ lý AI đọc SOP và lịch sử sửa chữa của chính công ty, gợi ý cách xử lý ngay lúc thợ báo hỏng.',
    },
];

export default function ProblemSection() {
    return (
        <section className="section" id="van-de" aria-labelledby="problem-h">
            <div className="wrap">
                <div className="section-head">
                    <h2 id="problem-h">
                        Nhà máy nào cũng gặp ba chuyện này. <span className="muted">Flowse làm ra để chấm dứt chúng.</span>
                    </h2>
                </div>
                <div className="grid fl-problems">
                    {PROBLEMS.map((p) => (
                        <article key={p.tag} className="card span-4 fl-problem">
                            <p className="t-label muted">{p.tag}</p>
                            <h3>{p.pain}</h3>
                            <p>{p.body}</p>
                            <p className="fl-problem__fix">
                                <strong>Với Flowse:</strong> {p.fix}
                            </p>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
