export default function WorkflowTabsSection() {
    return (
        <section className="section" id="quy-trinh" aria-labelledby="tour-h">
            <div className="wrap">
                <div className="grid grid--top">
                    <div className="span-5">
                        <div className="section-head">
                            <h2 id="tour-h">
                                Bốn việc Flowse làm thay bạn. <span className="muted">Chọn từng mục để xem.</span>
                            </h2>
                        </div>

                        <div className="tabs" role="tablist" aria-label="Nghiệp vụ Flowse">
                            <button
                                type="button"
                                className="tab"
                                role="tab"
                                aria-selected="true"
                                aria-controls="tour-p-1 tour-s-1"
                                id="tab-1"
                            >
                                Quét mã QR thiết bị
                            </button>
                            <button
                                type="button"
                                className="tab"
                                role="tab"
                                aria-selected="false"
                                aria-controls="tour-p-2 tour-s-2"
                                id="tab-2"
                            >
                                Mỗi bước đều có người chịu trách nhiệm
                            </button>
                            <button
                                type="button"
                                className="tab"
                                role="tab"
                                aria-selected="false"
                                aria-controls="tour-p-3 tour-s-3"
                                id="tab-3"
                            >
                                Theo dõi tỷ lệ đúng hạn
                            </button>
                            <button
                                type="button"
                                className="tab"
                                role="tab"
                                aria-selected="false"
                                aria-controls="tour-p-4 tour-s-4"
                                id="tab-4"
                            >
                                Vẫn dùng được khi mất sóng
                            </button>
                        </div>

                        <div className="fl-tour-panels">
                            <div className="fl-tour-panel" role="tabpanel" id="tour-p-1" aria-labelledby="tab-1">
                                <p>
                                    Quét tem QR gắn trên máy hoặc khu vực để mở ngay hồ sơ thiết bị, lịch sử bảo trì, đầu việc đang mở và tạo báo cáo sự cố tại chỗ.
                                </p>
                                <a className="link" href="#faq">
                                    Xem câu hỏi thường gặp
                                </a>
                            </div>

                            <div className="fl-tour-panel" role="tabpanel" id="tour-p-2" aria-labelledby="tab-2" hidden>
                                <p>
                                    Sự cố đi qua các bước Báo hỏng, Phân loại, Đang sửa, Chờ nghiệm thu rồi Đóng. Mỗi bước chỉ người đúng vai trò mới bấm được, và hệ thống lưu lại ai làm gì, lúc nào.
                                </p>
                                <a className="link" href="#faq">
                                    Xem câu hỏi thường gặp
                                </a>
                            </div>

                            <div className="fl-tour-panel" role="tabpanel" id="tour-p-3" aria-labelledby="tab-3" hidden>
                                <p>
                                    Sự cố nghiêm trọng phải được xử lý trong 60 phút. Flowse đo thời gian xử lý thật, nhắc sớm trước khi trễ hạn và không tính giờ khi đang chờ vật tư.
                                </p>
                                <a className="link" href="#faq">
                                    Xem câu hỏi thường gặp
                                </a>
                            </div>

                            <div className="fl-tour-panel" role="tabpanel" id="tour-p-4" aria-labelledby="tab-4" hidden>
                                <p>
                                    Xuống xưởng mất sóng vẫn chấm kiểm tra, chụp ảnh và báo sự cố được. Có mạng lại, dữ liệu tự gửi lên. Nếu ai đó đã sửa cùng phiếu, Flowse báo để bạn chọn chứ không âm thầm ghi đè.
                                </p>
                                <a className="link" href="#faq">
                                    Xem câu hỏi thường gặp
                                </a>
                            </div>
                        </div>
                    </div>

                    <div className="frame frame--split fl-tour-frame span-6 start-7">
                        <div className="stage stage--fade-br" id="tour-s-1" data-ui-loop="">
                            <div
                                className="at-rise fit"
                                style={{
                                    ['--fit-max' as string]: '400px',
                                    ['--ax' as string]: 'max(24px, 50% - 200px)',
                                    ['--ay' as string]: '56px',
                                    ['--ay-sm' as string]: '20px',
                                }}
                            >
                                <div className="ui ui-panel ui-search" data-ui="search">
                                    <div className="ui-search__field">
                                        <svg className="ui-icon" viewBox="0 0 16 16" aria-hidden="true">
                                            <circle cx="7" cy="7" r="4.5" />
                                            <path d="m10.5 10.5 3 3" />
                                        </svg>
                                        <span className="ui-search__q">
                                            <span data-search-q="">QR-CNC04</span>
                                            <i className="ui-search__caret" />
                                        </span>
                                        <kbd className="ui-search__kbd">QR</kbd>
                                    </div>
                                    <div className="ui-search__group">Ngữ cảnh thiết bị</div>
                                    <ul className="ui-search__list" data-search-list="">
                                        <li className="ui-search__row is-sel">
                                            <span className="ui-search__ico">
                                                <svg className="ui-icon" viewBox="0 0 16 16">
                                                    <path d="M4 2.5h5l3 3v8H4z" />
                                                    <path d="M9 2.5v3h3" />
                                                </svg>
                                            </span>
                                            <span className="ui-search__t">
                                                <b>SC-204 · CNC-04</b> lỗi dầu trục
                                            </span>
                                            <span className="ui-search__m">Sự cố</span>
                                        </li>
                                        <li className="ui-search__row">
                                            <span className="ui-search__ico">
                                                <svg className="ui-icon" viewBox="0 0 16 16">
                                                    <path d="m3.5 8.4 2.8 2.8 6.2-6.4" />
                                                </svg>
                                            </span>
                                            <span className="ui-search__t">
                                                <b>Checklist ca</b> · Tổ phay A
                                            </span>
                                            <span className="ui-search__m">Kiểm tra</span>
                                        </li>
                                        <li className="ui-search__row">
                                            <span className="ui-search__ico">
                                                <svg className="ui-icon" viewBox="0 0 16 16">
                                                    <rect x="2.5" y="4.5" width="11" height="8" rx="1" />
                                                    <path d="M5 4.5V3h6v1.5" />
                                                </svg>
                                            </span>
                                            <span className="ui-search__t">
                                                <b>Hồ sơ bảo trì</b> · Xưởng A
                                            </span>
                                            <span className="ui-search__m">Tài sản</span>
                                        </li>
                                    </ul>
                                    <div className="ui-search__foot">
                                        <span>
                                            <kbd>&uarr;</kbd>
                                            <kbd>&darr;</kbd> chọn
                                        </span>
                                        <span>
                                            <kbd>Enter</kbd> mở việc
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="stage stage--fade-br" id="tour-s-2" hidden>
                            <div
                                className="at-rise fit"
                                style={{
                                    ['--fit-max' as string]: '420px',
                                    ['--ax' as string]: 'max(24px, 50% - 210px)',
                                    ['--ay' as string]: '40px',
                                    ['--ay-sm' as string]: '20px',
                                }}
                            >
                                <div className="ui ui-panel ui-pipe" data-ui="pipeline-board">
                                    <div className="ui-pipe__head">
                                        <svg className="ui-icon ui-pipe__branch" viewBox="0 0 16 16" aria-hidden="true">
                                            <circle cx="4.5" cy="3.5" r="1.5" />
                                            <circle cx="4.5" cy="12.5" r="1.5" />
                                            <circle cx="11.5" cy="5" r="1.5" />
                                            <path d="M4.5 5v6M11.5 6.5c0 2.6-2.2 3.6-5.6 4.6" />
                                        </svg>
                                        <span className="ui-pipe__repo">Sự cố</span>
                                        <i className="ui-pipe__slash">/</i>
                                        <code className="ui-pipe__ref">SC-204</code>
                                        <span className="ui-pipe__run">Ca sáng</span>
                                        <span className="ui-spacer" />
                                        <span
                                            className="ui-chip ui-chip--ink ui-chip--live ui-pipe__chip"
                                            data-pipe-chip=""
                                            data-done="Đã nghiệm thu"
                                        >
                                            Đang chạy
                                        </span>
                                    </div>
                                    <div className="ui-pipe__commit">
                                        <span className="ui-avatar" data-tone="1">HN</span>
                                        <span className="ui-pipe__msg">Đúng người duyệt, có lưu lịch sử</span>
                                        <code className="ui-pipe__sha">Tổ phay A</code>
                                    </div>
                                    <ol className="ui-pipe__steps">
                                        <li className="ui-pipe__step is-done" data-step="reported">
                                            <span className="ui-pipe__ico"><svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5" /></svg></span>
                                            <span className="ui-pipe__name"><span className="ui-pipe__nm">Báo hỏng</span></span>
                                            <code className="ui-pipe__cmd">QR-CNC04</code>
                                            <span className="ui-pipe__time" data-time="">08:42</span>
                                            <span className="ui-pipe__bar"><i /></span>
                                        </li>
                                        <li className="ui-pipe__step is-done" data-step="triaged">
                                            <span className="ui-pipe__ico"><svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5" /></svg></span>
                                            <span className="ui-pipe__name"><span className="ui-pipe__nm">Phân loại</span></span>
                                            <code className="ui-pipe__cmd">Nghiêm trọng · 60p</code>
                                            <span className="ui-pipe__time" data-time="">08:45</span>
                                            <span className="ui-pipe__bar"><i /></span>
                                        </li>
                                        <li className="ui-pipe__step is-run" data-step="progress" style={{ ['--k' as string]: '0.65' }}>
                                            <span className="ui-pipe__ico"><svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5" /></svg></span>
                                            <span className="ui-pipe__name"><span className="ui-pipe__nm">Đang sửa</span></span>
                                            <code className="ui-pipe__cmd">VT-089 xuất kho</code>
                                            <span className="ui-pipe__time" data-time="09:12">09:05</span>
                                            <span className="ui-pipe__bar"><i /></span>
                                        </li>
                                        <li className="ui-pipe__step" data-step="verify">
                                            <span className="ui-pipe__ico"><svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5" /></svg></span>
                                            <span className="ui-pipe__name"><span className="ui-pipe__nm">Chờ nghiệm thu</span></span>
                                            <code className="ui-pipe__cmd">Ảnh nghiệm thu</code>
                                            <span className="ui-pipe__time" data-time="09:24">Chờ ảnh</span>
                                            <span className="ui-pipe__bar"><i /></span>
                                        </li>
                                        <li className="ui-pipe__step" data-step="resolved">
                                            <span className="ui-pipe__ico"><svg viewBox="0 0 16 16"><path d="m4.5 8.2 2.3 2.3 4.7-5" /></svg></span>
                                            <span className="ui-pipe__name"><span className="ui-pipe__nm">Đã đóng</span></span>
                                            <code className="ui-pipe__cmd">Quản lý đóng</code>
                                            <span className="ui-pipe__time" data-time="09:28">Chờ đóng</span>
                                            <span className="ui-pipe__bar"><i /></span>
                                        </li>
                                    </ol>
                                </div>
                            </div>
                        </div>

                        <div className="stage stage--fade-br" id="tour-s-3" hidden>
                            <div
                                className="at-rise fit to-edge"
                                style={{
                                    ['--fit-max' as string]: '420px',
                                    ['--ax' as string]: 'max(24px, 50% - 210px)',
                                    ['--ay' as string]: '48px',
                                    ['--ay-sm' as string]: '20px',
                                }}
                            >
                                <div
                                    className="ui ui-panel ui-stat"
                                    data-ui="stat"
                                    data-from="86"
                                    data-to="94"
                                    data-suffix="%"
                                    data-ui-opts='{"fill":true}'
                                >
                                    <div className="ui-stat__head">
                                        <div className="ui-stat__top">
                                            <span className="ui-stat__label">Sự cố xử lý đúng hạn</span>
                                            <span className="ui-stat__range">
                                                14 ngày qua
                                                <svg className="ui-icon" viewBox="0 0 16 16" aria-hidden="true">
                                                    <path d="m4.5 6.5 3.5 3.5 3.5-3.5" />
                                                </svg>
                                            </span>
                                        </div>
                                        <div className="ui-stat__line">
                                            <span className="ui-stat__num" data-stat-num="">94%</span>
                                            <span className="ui-chip ui-chip--plain ui-stat__delta">+8%</span>
                                            <span className="ui-stat__sub">Xưởng sản xuất · cập nhật mỗi phút</span>
                                        </div>
                                    </div>
                                    <div className="ui-stat__chart">
                                        <svg className="ui-stat__svg" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
                                            <path className="ui-stat__grid" d="M0 30.5H400M0 60.5H400M0 90.5H400" />
                                            <path className="ui-stat__cover" fillRule="evenodd" d="" />
                                            <g className="ui-stat__bars">
                                                <rect rx="3" x="0" y="48" width="21" height="72" />
                                                <rect rx="3" x="29" y="42" width="21" height="78" />
                                                <rect rx="3" x="58" y="45" width="21" height="75" />
                                                <rect rx="3" x="87" y="38" width="21" height="82" />
                                                <rect rx="3" x="116" y="40" width="21" height="80" />
                                                <rect rx="3" x="145" y="34" width="21" height="86" />
                                                <rect rx="3" x="174" y="36" width="21" height="84" />
                                                <rect rx="3" x="204" y="30" width="21" height="90" />
                                                <rect rx="3" x="233" y="32" width="21" height="88" />
                                                <rect rx="3" x="262" y="25" width="21" height="95" />
                                                <rect rx="3" x="291" y="28" width="21" height="92" />
                                                <rect rx="3" x="320" y="22" width="21" height="98" />
                                                <rect rx="3" x="349" y="24" width="21" height="96" />
                                                <rect rx="3" x="378" y="16" width="21" height="104" />
                                            </g>
                                        </svg>
                                        <div className="ui-stat__axis" aria-hidden="true">
                                            <span>Tuần 47</span>
                                            <span>Tuần 48</span>
                                            <span>Hôm nay</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="stage stage--fade-br" id="tour-s-4" hidden>
                            <div
                                className="at-corner wide"
                                style={{
                                    ['--ax' as string]: '28px',
                                    ['--ay' as string]: '44px',
                                    ['--w' as string]: '560px',
                                }}
                            >
                                <div className="ui ui-files" data-ui="files" data-reading="Đang gửi {n} / {total}">
                                    <div className="ui-files__status">
                                        <span className="ui-dot" />
                                        <span data-files-status="">Có mạng lại, đã gửi 6 mục</span>
                                    </div>
                                    <ul className="ui-files__grid">
                                        <li className="ui-file is-done">
                                            <span className="ui-file__icon">
                                                <img src="/assets/icons/ui-qr-code.svg" alt="" width={24} height={24} loading="lazy" />
                                            </span>
                                            <span className="ui-file__name">Checklist ca sáng</span>
                                            <span className="ui-file__kind">Lưu trên máy</span>
                                            <span className="ui-file__bar"><i /></span>
                                            <span className="ui-file__check">
                                                <svg viewBox="0 0 16 16" aria-hidden="true">
                                                    <path d="m4.5 8.2 2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                            </span>
                                        </li>
                                        <li className="ui-file is-done">
                                            <span className="ui-file__icon">
                                                <img src="/assets/icons/ui-triangle-alert.svg" alt="" width={24} height={24} loading="lazy" />
                                            </span>
                                            <span className="ui-file__name">Nháp SC-204</span>
                                            <span className="ui-file__kind">Idempotency</span>
                                            <span className="ui-file__bar"><i /></span>
                                            <span className="ui-file__check">
                                                <svg viewBox="0 0 16 16" aria-hidden="true">
                                                    <path d="m4.5 8.2 2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                            </span>
                                        </li>
                                        <li className="ui-file is-done">
                                            <span className="ui-file__icon">
                                                <img src="/assets/icons/ui-wrench.svg" alt="" width={24} height={24} loading="lazy" />
                                            </span>
                                            <span className="ui-file__name">Ảnh hiện trường</span>
                                            <span className="ui-file__kind">Chờ gửi ảnh</span>
                                            <span className="ui-file__bar"><i /></span>
                                            <span className="ui-file__check">
                                                <svg viewBox="0 0 16 16" aria-hidden="true">
                                                    <path d="m4.5 8.2 2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                            </span>
                                        </li>
                                        <li className="ui-file is-done">
                                            <span className="ui-file__icon">
                                                <img src="/assets/icons/ui-refresh-cw.svg" alt="" width={24} height={24} loading="lazy" />
                                            </span>
                                            <span className="ui-file__name">Phiếu SC-204</span>
                                            <span className="ui-file__kind">Không bị trùng</span>
                                            <span className="ui-file__bar"><i /></span>
                                            <span className="ui-file__check">
                                                <svg viewBox="0 0 16 16" aria-hidden="true">
                                                    <path d="m4.5 8.2 2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                            </span>
                                        </li>
                                        <li className="ui-file is-done">
                                            <span className="ui-file__icon">
                                                <img src="/assets/icons/ui-smartphone.svg" alt="" width={24} height={24} loading="lazy" />
                                            </span>
                                            <span className="ui-file__name">Hồ sơ máy</span>
                                            <span className="ui-file__kind">Xem khi mất sóng</span>
                                            <span className="ui-file__bar"><i /></span>
                                            <span className="ui-file__check">
                                                <svg viewBox="0 0 16 16" aria-hidden="true">
                                                    <path d="m4.5 8.2 2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                            </span>
                                        </li>
                                        <li className="ui-file is-done">
                                            <span className="ui-file__icon">
                                                <img src="/assets/icons/ui-circle-check-big.svg" alt="" width={24} height={24} loading="lazy" />
                                            </span>
                                            <span className="ui-file__name">Đã lên hệ thống</span>
                                            <span className="ui-file__kind">Có lưu lịch sử</span>
                                            <span className="ui-file__bar"><i /></span>
                                            <span className="ui-file__check">
                                                <svg viewBox="0 0 16 16" aria-hidden="true">
                                                    <path d="m4.5 8.2 2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                            </span>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
