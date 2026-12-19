import { Link } from 'react-router-dom';

const HERO_MESH_PALETTE = JSON.stringify({
    bg: '#cdd6c6',
    surface: '#dce3d6',
    ink: '#262d24',
    muted: '#535b51',
    accent: '#0e7c74',
});

export default function HeroSection() {
    return (
        <section className="hero hero--collage" data-enter="" aria-labelledby="hero-h">
            <div className="wrap">
                <div className="hero-text grid hero__grid">
                    <div className="hero__text span-5">
                        <h1 id="hero-h">Một nơi làm việc chung cho cả nhà máy, từ văn phòng đến xưởng</h1>
                        <p className="hero__lead">
                            Không còn việc nằm rải rác trong tin nhắn và sổ tay. Flowse dẫn từng quy trình nhiều bước tới đúng người, nhắc trước khi trễ hạn, và có trợ lý AI trả lời từ chính tài liệu, lịch sử sửa máy của công ty.
                        </p>
                        <div className="btn-row">
                            <Link className="btn btn--primary" to="/register">
                                Bắt đầu sử dụng
                                <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
                                    <path className="m-arrow__stem" d="M1 6h8" />
                                    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
                                </svg>
                            </Link>
                            <a className="btn btn--secondary" href="#giao-dien">
                                Xem giao diện mẫu
                            </a>
                        </div>
                        <p className="hero__proof">
                            Dùng trên máy tính và điện thoại, kể cả khi xuống xưởng mất sóng.
                        </p>
                    </div>

                    <div
                        className="hero__art span-6 start-7"
                        data-fx="gradient-mesh"
                        data-fx-seed="17"
                        data-fx-palette={HERO_MESH_PALETTE}
                        role="img"
                        aria-label="Danh sách việc, sự cố và thẻ nhắc hạn xử lý 60 phút của Flowse"
                    >
                        <div className="ly-piece ly-piece--main" aria-hidden="true">
                            <div
                                className="ui ui-panel ui-win"
                                data-ui="window"
                                data-open="Đang mở"
                                data-work="Đang xử lý"
                                data-done="Đã xong"
                            >
                                <div className="ui-win__bar">
                                    <span className="ui-dots" aria-hidden="true">
                                        <i />
                                        <i />
                                        <i />
                                    </span>
                                    <span className="ui-win__crumb">
                                        An Phát · Bình Dương <i>/</i> <b>Công việc</b>
                                    </span>
                                    <span className="ui-spacer" />
                                    <span className="ui-win__search" aria-hidden="true">
                                        <svg className="ui-icon" viewBox="0 0 16 16">
                                            <circle cx="7" cy="7" r="4.5" />
                                            <path d="m10.5 10.5 3 3" />
                                        </svg>
                                        <span className="ui-win__ph">Tìm việc</span>
                                        <span className="ui-kbd">/</span>
                                    </span>
                                </div>

                                <div className="ui-win__body">
                                    <nav className="ui-win__side" aria-hidden="true">
                                        <span className="ui-win__nav is-on">
                                            <svg className="ui-icon" viewBox="0 0 16 16">
                                                <path d="M2.5 9h3l1 1.5h3l1-1.5h3" />
                                                <path d="M2.5 9 4 3.5h8L13.5 9v3.5h-11z" />
                                            </svg>
                                            Tất cả<em>12</em>
                                        </span>
                                        <span className="ui-win__nav">
                                            <svg className="ui-icon" viewBox="0 0 16 16">
                                                <circle cx="8" cy="6" r="2.5" />
                                                <path d="M3.5 13.5c.6-2.3 2.4-3.5 4.5-3.5s3.9 1.2 4.5 3.5" />
                                            </svg>
                                            Của tôi<em>4</em>
                                        </span>
                                        <span className="ui-win__nav">
                                            <svg className="ui-icon" viewBox="0 0 16 16">
                                                <circle cx="8" cy="8" r="5.5" />
                                                <path d="M8 5v3l2 1.5" />
                                            </svg>
                                            Chờ duyệt<em>2</em>
                                        </span>
                                        <span className="ui-win__nav">
                                            <svg className="ui-icon" viewBox="0 0 16 16">
                                                <path d="m3.5 8.4 2.8 2.8 6.2-6.4" />
                                            </svg>
                                            Đã đóng
                                        </span>
                                        <span className="ui-win__label">Phân xưởng</span>
                                        <span className="ui-win__nav">
                                            <span className="ui-win__hash">#</span>Xưởng Phay A
                                        </span>
                                        <span className="ui-win__nav">
                                            <span className="ui-win__hash">#</span>Kho Vật Tư
                                        </span>
                                    </nav>

                                    <div className="ui-win__main">
                                        <div className="ui-win__cols" aria-hidden="true">
                                            <span>Phụ trách</span>
                                            <span>Đầu việc</span>
                                            <span>Trạng thái</span>
                                            <span className="ly-cut-hide">Cập nhật</span>
                                        </div>
                                        <ul className="ui-win__rows">
                                            <li className="ui-win__row" data-row="">
                                                <span className="ui-avatar" data-tone="1">HN</span>
                                                <span className="ui-win__who">Hoàng Nam</span>
                                                <span className="ui-win__sub">SC-204 · CNC-04 sụt áp suất dầu</span>
                                                <span className="ui-win__st" data-st="">Đang mở</span>
                                                <span className="ui-win__age ly-cut-hide">2p</span>
                                            </li>
                                            <li className="ui-win__row" data-row="">
                                                <span className="ui-avatar" data-tone="3">TH</span>
                                                <span className="ui-win__who">Thu Hà</span>
                                                <span className="ui-win__sub">KT-112 · Kiểm tra van khí nén ca sáng</span>
                                                <span className="ui-win__st" data-st="">Đang mở</span>
                                                <span className="ui-win__age ly-cut-hide">6p</span>
                                            </li>
                                            <li className="ui-win__row" data-row="">
                                                <span className="ui-avatar" data-tone="4">QB</span>
                                                <span className="ui-win__who">Quốc Bảo</span>
                                                <span className="ui-win__sub">VT-089 · Xuất 2 bạc đạn SKF 6205</span>
                                                <span className="ui-win__st is-you" data-st="">Cần duyệt</span>
                                                <span className="ui-win__age ly-cut-hide">11p</span>
                                            </li>
                                            <li className="ui-win__row" data-row="">
                                                <span className="ui-avatar" data-tone="2">MA</span>
                                                <span className="ui-win__who">Minh Anh</span>
                                                <span className="ui-win__sub">DA-310 · Rà soát định mức bảo trì Q4</span>
                                                <span className="ui-win__st is-work" data-st="">Đang xử lý</span>
                                                <span className="ui-win__age ly-cut-hide">18p</span>
                                            </li>
                                            <li className="ui-win__row" data-row="">
                                                <span className="ui-avatar" data-tone="5">ĐT</span>
                                                <span className="ui-win__who">Đức Thịnh</span>
                                                <span className="ui-win__sub">BT-018 · Thay lọc gió máy nén #2</span>
                                                <span className="ui-win__st is-done" data-st="">Đã xong</span>
                                                <span className="ui-win__age ly-cut-hide">24p</span>
                                            </li>
                                            <li className="ui-win__row" data-row="">
                                                <span className="ui-avatar" data-tone="3">NM</span>
                                                <span className="ui-win__who">Ngọc Mai</span>
                                                <span className="ui-win__sub">YC-261 · Cấp bảo hộ tổ lắp ráp</span>
                                                <span className="ui-win__st is-done" data-st="">Đã xong</span>
                                                <span className="ui-win__age ly-cut-hide">31p</span>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="ly-piece ly-piece--note ui ui-panel" aria-hidden="true" data-ly-steps="700">
                            <div className="fl-hero-card__head">
                                <span className="fl-hero-card__title">Hạn xử lý · SC-204</span>
                                <span className="ui-chip ui-chip--ink" data-step="" data-step-at="4">
                                    Đang tính giờ lại
                                </span>
                            </div>
                            <div className="fl-hero-card__line" data-step="">
                                <span className="fl-hero-card__badge is-warn">!</span>
                                <span>
                                    Còn 12 phút tới hạn <strong>60 phút</strong>, đã nhắc tổ trưởng
                                </span>
                            </div>
                            <div className="fl-hero-card__line" data-step="">
                                <span className="fl-hero-card__badge">✓</span>
                                <span>
                                    Ngừng tính giờ khi <strong>chờ kho cấp linh kiện</strong>
                                </span>
                            </div>
                            <div className="fl-hero-card__line" data-step="">
                                <span className="fl-hero-card__badge">✓</span>
                                <span>
                                    Kho đã xuất <strong>VT-089</strong>, tính giờ tiếp
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
