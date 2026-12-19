const HUB_DIAGRAM_SPEC = JSON.stringify({
    layout: 'hub',
    alt: 'Flowse kết nối quét mã QR, nhắc hạn xử lý, duyệt vật tư, xuất kho, kiểm tra máy và dùng được khi mất sóng.',
    center: {
        label: 'Flowse',
        icon: 'ui:cpu',
    },
    spokes: [
        { label: 'Quét mã QR', icon: 'ui:qr-code' },
        { label: 'Nhắc hạn xử lý', icon: 'ui:triangle-alert' },
        { label: 'Duyệt vật tư', icon: 'ui:shield-check' },
        { label: 'Xuất linh kiện', icon: 'ui:package' },
        { label: 'Kiểm tra máy', icon: 'ui:wrench' },
        { label: 'Dùng khi mất sóng', icon: 'ui:smartphone' },
    ],
});

export default function FeaturesSection() {
    return (
        <section className="section g2 g2m" id="tinh-nang" aria-labelledby="features-h">
            <div className="wrap">
                <div className="group">
                    <div className="section-head">
                        <h2 id="features-h">
                            Điều phối tiến độ và rủi ro cùng Flowse. <span className="muted">Từ xưởng lên văn phòng.</span>
                        </h2>
                    </div>

                    <div className="grid">
                        <article className="card card--row card--open span-6">
                            <h3>Nhắc trước khi trễ hạn sửa máy</h3>
                            <p>
                                Mỗi sự cố có hạn xử lý theo mức độ nghiêm trọng. Flowse nhắc tổ trưởng trước khi trễ hạn và tự ngừng tính giờ khi đang chờ kho cấp linh kiện.
                            </p>
                            <div className="panel">
                                <div className="stage stage--fade-b">
                                    <div
                                        className="at-rise fit"
                                        style={{
                                            ['--fit-max' as string]: '380px',
                                            ['--ax' as string]: 'max(24px, 50% - 190px)',
                                            ['--ay' as string]: '64px',
                                            ['--ay-sm' as string]: '16px',
                                        }}
                                        data-ui-loop=""
                                    >
                                        <div className="ui ui-notify" data-ui="notify">
                                            <ul className="ui-notify__list" data-notify-list="">
                                                <li className="ui-note">
                                                    <span className="ui-note__ico">
                                                        <svg className="ui-icon" viewBox="0 0 16 16">
                                                            <circle cx="8" cy="8" r="5.5" />
                                                            <path d="M8 5v3l2 1.2" />
                                                        </svg>
                                                    </span>
                                                    <span className="ui-note__text">
                                                        <span className="ui-note__title">
                                                            Sắp tới hạn xử lý <time>vừa xong</time>
                                                        </span>
                                                        <span className="ui-note__body">SC-204 · CNC-04 còn 12 phút trước hạn</span>
                                                    </span>
                                                </li>
                                                <li className="ui-note">
                                                    <span className="ui-avatar ui-note__av" data-tone="4">QB</span>
                                                    <span className="ui-note__text">
                                                        <span className="ui-note__title">
                                                            Quốc Bảo duyệt VT-089 <time>4p</time>
                                                        </span>
                                                        <span className="ui-note__body">Tính giờ lại sau khi kho xuất bạc đạn</span>
                                                    </span>
                                                </li>
                                                <li className="ui-note">
                                                    <span className="ui-note__ico">
                                                        <svg className="ui-icon" viewBox="0 0 16 16">
                                                            <path d="m3.5 8.4 2.8 2.8 6.2-6.4" />
                                                        </svg>
                                                    </span>
                                                    <span className="ui-note__text">
                                                        <span className="ui-note__title">
                                                            Kiểm tra ca sáng đạt <time>15p</time>
                                                        </span>
                                                        <span className="ui-note__body">18/18 đầu việc phòng sản xuất đúng giờ</span>
                                                    </span>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </article>

                        <article className="card card--row card--open span-6">
                            <h3>Phân quyền phê duyệt tại nhà máy</h3>
                            <p>
                                Chỉ quản lý đúng thẩm quyền phòng ban mới được duyệt chi phí, đổi phân quyền hoặc đóng sự cố, không ai đi tắt quy trình.
                            </p>
                            <div className="panel">
                                <div className="stage stage--fade-b">
                                    <div
                                        className="at-right to-edge"
                                        style={{ ['--ax' as string]: '32px', ['--ay' as string]: '40px' }}
                                    >
                                        <div className="ui ui-panel ui-toggles" data-ui="toggles">
                                            <div className="ui-head">
                                                <svg className="ui-icon ui-toggles__ico" viewBox="0 0 16 16" aria-hidden="true">
                                                    <path d="M8 1.8 13 4v3.6c0 3-2.1 5.4-5 6.6-2.9-1.2-5-3.6-5-6.6V4z" />
                                                    <path d="m5.8 8 1.6 1.6 3-3.2" />
                                                </svg>
                                                <div className="ui-title">Quy tắc duyệt của nhà máy</div>
                                                <span className="ui-spacer" />
                                                <div className="ui-meta" data-tg-count="">4 / 5 bật</div>
                                            </div>
                                            <ul className="ui-toggles__list">
                                                <li className="ui-tg">
                                                    <span className="ui-tg__text">
                                                        <span className="ui-tg__label">Đóng sự cố từ Quản lý trở lên</span>
                                                        <span className="ui-tg__sub">Cần có mạng khi nghiệm thu</span>
                                                    </span>
                                                    <button
                                                        className="ui-switch is-on"
                                                        type="button"
                                                        role="switch"
                                                        aria-checked="true"
                                                        aria-label="Đóng sự cố từ Quản lý trở lên"
                                                    >
                                                        <i />
                                                    </button>
                                                </li>
                                                <li className="ui-tg">
                                                    <span className="ui-tg__text">
                                                        <span className="ui-tg__label">Mở lại sự cố trong 24 giờ</span>
                                                        <span className="ui-tg__sub">Yêu cầu ghi rõ nguyên nhân tái lỗi</span>
                                                    </span>
                                                    <button
                                                        className="ui-switch is-on"
                                                        type="button"
                                                        role="switch"
                                                        aria-checked="true"
                                                        aria-label="Mở lại sự cố trong 24 giờ"
                                                    >
                                                        <i />
                                                    </button>
                                                </li>
                                                <li className="ui-tg">
                                                    <span className="ui-tg__text">
                                                        <span className="ui-tg__label">Chặn AI tự ý phê duyệt phiếu</span>
                                                        <span className="ui-tg__sub">AI chỉ soạn nháp, người duyệt thực</span>
                                                    </span>
                                                    <button
                                                        className="ui-switch is-on"
                                                        type="button"
                                                        role="switch"
                                                        aria-checked="true"
                                                        aria-label="Chặn AI tự ý phê duyệt phiếu"
                                                    >
                                                        <i />
                                                    </button>
                                                </li>
                                                <li className="ui-tg">
                                                    <span className="ui-tg__text">
                                                        <span className="ui-tg__label">Cho phép duyệt offline tại xưởng</span>
                                                        <span className="ui-tg__sub">Khóa hoàn toàn thao tác tài chính</span>
                                                    </span>
                                                    <button
                                                        className="ui-switch"
                                                        type="button"
                                                        role="switch"
                                                        aria-checked="false"
                                                        aria-label="Cho phép duyệt offline tại xưởng"
                                                    >
                                                        <i />
                                                    </button>
                                                </li>
                                                <li className="ui-tg">
                                                    <span className="ui-tg__text">
                                                        <span className="ui-tg__label">Không ghi đè khi hai người cùng sửa</span>
                                                        <span className="ui-tg__sub">Báo rõ để chọn bản đúng</span>
                                                    </span>
                                                    <button
                                                        className="ui-switch is-on"
                                                        type="button"
                                                        role="switch"
                                                        aria-checked="true"
                                                        aria-label="Không ghi đè khi hai người cùng sửa"
                                                    >
                                                        <i />
                                                    </button>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </article>
                    </div>
                </div>

                <div className="grid">
                    <article className="card card--row card--open span-6">
                        <h3>Kiểm tra QR tạo sự cố trong Flowse</h3>
                        <p>
                            Kỹ thuật viên quét mã QR tại máy, đánh dấu từng hạng mục kiểm tra; mục không đạt tự sinh phiếu sự cố kèm ảnh chụp.
                        </p>
                        <div className="panel">
                            <div className="stage stage--fade-b">
                                <div
                                    className="at-rise fit"
                                    style={{
                                        ['--fit-max' as string]: '360px',
                                        ['--ax' as string]: 'max(24px, 50% - 180px)',
                                        ['--ay' as string]: '56px',
                                        ['--ay-sm' as string]: '16px',
                                    }}
                                >
                                    <div className="ui ui-panel ui-checks" data-ui="checklist">
                                        <div className="ui-checks__head">
                                            <div className="ui-title">Kiểm tra định kỳ · CNC-04</div>
                                            <span className="ui-spacer" />
                                            <div className="ui-meta" data-checks-count="">3 / 5 đạt</div>
                                        </div>
                                        <div className="ui-checks__bar">
                                            <i data-checks-bar="" style={{ ['--k' as string]: '0.6' }} />
                                        </div>
                                        <ul className="ui-checks__list">
                                            <li className="ui-check is-done">
                                                <span className="ui-check__box">
                                                    <svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5" /></svg>
                                                </span>
                                                <span className="ui-check__label">Quét tem QR thân máy QR-CNC04</span>
                                            </li>
                                            <li className="ui-check is-done">
                                                <span className="ui-check__box">
                                                    <svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5" /></svg>
                                                </span>
                                                <span className="ui-check__label">Kiểm tra điện áp nguồn 380V</span>
                                            </li>
                                            <li className="ui-check is-done">
                                                <span className="ui-check__box">
                                                    <svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5" /></svg>
                                                </span>
                                                <span className="ui-check__label">Đo nhiệt độ dầu làm mát (41°C)</span>
                                            </li>
                                            <li className="ui-check">
                                                <span className="ui-check__box">
                                                    <svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5" /></svg>
                                                </span>
                                                <span className="ui-check__label">Áp suất bạc đạn trục Y (Không đạt → SC-204)</span>
                                            </li>
                                            <li className="ui-check">
                                                <span className="ui-check__box">
                                                    <svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5" /></svg>
                                                </span>
                                                <span className="ui-check__label">Chụp ảnh hiện trường lưu đồng bộ</span>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </article>

                    <article className="card card--row card--open span-6">
                        <h3>Điều phối vật tư nối xưởng với kho</h3>
                        <p>
                            Thợ xin vật tư ngay trên phiếu sự cố, quản lý duyệt, kho xuất hàng, rồi việc sửa chạy tiếp mà không phải gọi điện qua lại.
                        </p>
                        <div className="panel">
                            <div
                                className="dg"
                                data-diagram=""
                                data-dg-still=""
                                data-icon-base="/assets/icons/"
                            >
                                <script
                                    type="application/json"
                                    dangerouslySetInnerHTML={{ __html: HUB_DIAGRAM_SPEC }}
                                />
                            </div>
                        </div>
                    </article>
                </div>
            </div>
        </section>
    );
}
