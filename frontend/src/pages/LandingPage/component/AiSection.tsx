const CAPABILITIES = [
    {
        title: 'Hỏi gì cũng trả lời từ tài liệu của chính công ty',
        body: 'Nạp SOP, sổ tay máy, quy định an toàn một lần. AI trả lời kèm nguồn để bạn kiểm tra; không có trong tài liệu thì nói chưa tìm thấy, không tự bịa.',
    },
    {
        title: 'Gợi ý cách sửa ngay lúc báo hỏng',
        body: 'Thợ vừa chọn máy và triệu chứng, Flowse đã hiện những lần máy đó từng hỏng giống vậy và lần trước sửa thế nào.',
    },
    {
        title: 'Xem trước ảnh nghiệm thu giúp quản đốc',
        body: 'Ảnh mờ, ảnh không liên quan hay ảnh chụp nhầm máy khác được gắn cờ để quản đốc xem lại trước khi đóng sự cố.',
    },
    {
        title: 'Giao việc bằng câu nói thường',
        body: '“Giao Thành kiểm tra BT-07 trước 15h” là đủ để AI soạn việc. Việc chỉ được tạo khi bạn bấm đồng ý.',
    },
];

export default function AiSection() {
    return (
        <section className="section" id="tro-ly-ai" aria-labelledby="ai-h">
            <div className="wrap">
                <div className="grid grid--top">
                    <div className="span-5">
                        <div className="section-head">
                            <h2 id="ai-h">
                                Trợ lý AI hiểu nhà máy của bạn. <span className="muted">Kinh nghiệm không còn đi theo người nghỉ việc.</span>
                            </h2>
                        </div>
                        <ul className="fl-ai-list">
                            {CAPABILITIES.map((c) => (
                                <li key={c.title}>
                                    <h3>{c.title}</h3>
                                    <p>{c.body}</p>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div
                        className="frame fl-tour-frame fl-ai-frame span-6 start-7"
                        role="img"
                        aria-label="Flowse AI trả lời câu hỏi về băng tải BT-07 rung, dẫn nguồn từ sự cố số 21 và quy trình SOP-BT-01"
                    >
                        <div className="stage stage--fade-b" data-ui-loop="">
                            <div
                                className="at-rise to-edge fit"
                                style={{
                                    ['--fit-max' as string]: '400px',
                                    ['--ax' as string]: 'max(24px, 50% - 200px)',
                                    ['--ay' as string]: '48px',
                                    ['--ay-sm' as string]: '20px',
                                }}
                            >
                                <div className="ui ui-panel ui-chat" data-ui="chat" aria-hidden="true">
                                    <div className="ui-head">
                                        <span className="ui-agent" aria-hidden="true" />
                                        <div className="ui-title">Flowse AI</div>
                                        <span className="ui-chat__online">Đọc tài liệu An Phát</span>
                                        <span className="ui-spacer" />
                                    </div>
                                    <div className="ui-chat__body">
                                        <div className="ui-chat__day">Hôm nay · 08:51 · Băng tải BT-07</div>
                                        <div className="ui-msg ui-msg--me" data-chat-q="">
                                            <span className="ui-msg__text">BT-07 rung và kêu lạch cạch, kiểm tra gì trước?</span>
                                        </div>
                                        <div className="ui-msg ui-msg--bot" data-chat-a="">
                                            <span className="ui-agent ui-msg__av" aria-hidden="true" />
                                            <span className="ui-msg__col">
                                                <span className="ui-chat__answer">
                                                    Lần trước do <b>vòng bi 6204 ở con lăn số 3</b> mòn vì thiếu mỡ. Dừng máy, khóa LOTO, kiểm tra vòng bi rồi siết bu lông đế <b>45 N·m</b>.
                                                </span>
                                                <span className="ui-chat__srcs">
                                                    <span className="ui-chat__src">
                                                        <svg className="ui-icon" viewBox="0 0 16 16">
                                                            <path d="M10.5 2.5a3 3 0 0 0-3.2 4L3 10.8 5.2 13l4.3-4.3a3 3 0 0 0 4-3.2l-1.8 1.8-1.9-.4-.4-1.9z" />
                                                        </svg>
                                                        Sự cố #21 · BT-07
                                                    </span>
                                                    <span className="ui-chat__src">
                                                        <svg className="ui-icon" viewBox="0 0 16 16">
                                                            <path d="M4 2.5h5l3 3v8H4z" />
                                                            <path d="M9 2.5v3h3" />
                                                        </svg>
                                                        SOP-BT-01 · mục 3
                                                    </span>
                                                </span>
                                            </span>
                                        </div>
                                        <div className="ui-msg ui-msg--me">
                                            <span className="ui-msg__text">Ok, mình xử lý luôn.</span>
                                        </div>
                                    </div>
                                    <div className="ui-chat__input">
                                        <span className="ui-chat__ph">Hỏi Flowse AI</span>
                                        <span className="ui-chat__send" aria-hidden="true">
                                            <svg viewBox="0 0 16 16" width="14" height="14">
                                                <path d="M8 13V3.5M3.8 7.5 8 3.3l4.2 4.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
