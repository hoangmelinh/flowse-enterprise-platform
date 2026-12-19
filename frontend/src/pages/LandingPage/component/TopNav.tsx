import { Link } from 'react-router-dom';
import { FlowseLogo } from '@/components/FlowseLogo';

export default function TopNav() {
    return (
        <header className="nav">
            <div className="wrap nav__bar">
                <a className="skip-link" href="#top">
                    Bỏ qua đến nội dung
                </a>

                <a className="nav__logo" href="#top">
                    <FlowseLogo size={24} />
                    <span>Flowse</span>
                </a>

                <nav className="nav__links" aria-label="Điều hướng chính">
                    <div className="nav__item">
                        <a className="nav__link" href="#giao-dien">
                            Sản phẩm{' '}
                            <svg className="chev" viewBox="0 0 12 12" aria-hidden="true">
                                <path
                                    d="M3 4.5l3 3 3-3"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </a>
                        <div className="nav__menu">
                            <div className="wrap grid">
                                <a className="menu-card span-4" href="#giao-dien">
                                    <div className="panel">
                                        <div className="stage stage--fade-br">
                                            <div className="at-corner" style={{ ['--ax' as string]: '20px', ['--ay' as string]: '20px' }}>
                                                <div
                                                    className="ui ui-panel ui-win"
                                                    data-ui="window"
                                                    data-ui-opts='{"compact":true}'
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
                                                            Công việc <i>/</i> <b>Việc chung</b>
                                                        </span>
                                                    </div>
                                                    <div className="ui-win__body" style={{ gridTemplateColumns: '1fr', minHeight: 160 }}>
                                                        <div className="ui-win__main">
                                                            <ul className="ui-win__rows">
                                                                <li className="ui-win__row is-sel" data-row="">
                                                                    <span className="ui-avatar" data-tone="1">MA</span>
                                                                    <span className="ui-win__who">Minh Anh</span>
                                                                    <span className="ui-win__sub">SC-204 · CNC-04 lỗi dầu</span>
                                                                    <span className="ui-win__st is-work" data-st="">Đang xử lý</span>
                                                                </li>
                                                                <li className="ui-win__row" data-row="">
                                                                    <span className="ui-avatar" data-tone="4">HN</span>
                                                                    <span className="ui-win__who">Hoàng Nam</span>
                                                                    <span className="ui-win__sub">VT-089 · Bạc đạn 6205</span>
                                                                    <span className="ui-win__st is-you" data-st="">Chờ duyệt</span>
                                                                </li>
                                                            </ul>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <span className="t-card">Workspace chung</span>
                                    <span className="t-small muted">Văn phòng và xưởng chung một chỗ, không còn việc rơi rớt</span>
                                </a>

                                <a className="menu-card span-4" href="#quy-trinh">
                                    <div className="panel">
                                        <div className="stage stage--fade-br">
                                            <div className="at-corner" style={{ ['--ax' as string]: '20px', ['--ay' as string]: '20px' }}>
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
                                                                    Sắp tới hạn xử lý <time>1p</time>
                                                                </span>
                                                                <span className="ui-note__body">CNC-04 còn 12 phút trước hạn phản hồi</span>
                                                            </span>
                                                        </li>
                                                        <li className="ui-note">
                                                            <span className="ui-avatar ui-note__av" data-tone="5">QB</span>
                                                            <span className="ui-note__text">
                                                                <span className="ui-note__title">
                                                                    Đã duyệt vật tư <time>4p</time>
                                                                </span>
                                                                <span className="ui-note__body">Phiếu VT-089 · Xuất kho truyền động</span>
                                                            </span>
                                                        </li>
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <span className="t-card">Quy trình không sót bước</span>
                                    <span className="t-small muted">Dẫn từng bước, đúng người duyệt, nhắc trước khi trễ hạn</span>
                                </a>

                                <a className="menu-card span-4" href="#tro-ly-ai">
                                    <div className="panel">
                                        <div className="stage stage--fade-br">
                                            <div className="at-corner" style={{ ['--ax' as string]: '20px', ['--ay' as string]: '20px' }}>
                                                <div className="ui ui-panel ui-search" data-ui="search">
                                                    <div className="ui-search__field">
                                                        <svg className="ui-icon" viewBox="0 0 16 16" aria-hidden="true">
                                                            <circle cx="7" cy="7" r="4.5" />
                                                            <path d="m10.5 10.5 3 3" />
                                                        </svg>
                                                        <span className="ui-search__q">
                                                            <span data-search-q="">BT-07 rung, kêu lạ</span>
                                                            <i className="ui-search__caret" />
                                                        </span>
                                                        <kbd className="ui-search__kbd">AI</kbd>
                                                    </div>
                                                    <ul className="ui-search__list" data-search-list="">
                                                        <li className="ui-search__row is-sel">
                                                            <span className="ui-search__ico">
                                                                <svg className="ui-icon" viewBox="0 0 16 16">
                                                                    <rect x="2.5" y="2.5" width="4" height="4" />
                                                                    <rect x="9.5" y="2.5" width="4" height="4" />
                                                                    <rect x="2.5" y="9.5" width="4" height="4" />
                                                                </svg>
                                                            </span>
                                                            <span className="ui-search__t">
                                                                <b>Sự cố #21</b> · Thay vòng bi 6204
                                                            </span>
                                                            <span className="ui-search__m">Đã sửa</span>
                                                        </li>
                                                        <li className="ui-search__row">
                                                            <span className="ui-search__ico">
                                                                <svg className="ui-icon" viewBox="0 0 16 16">
                                                                    <path d="M4 2.5h5l3 3v8H4z" />
                                                                    <path d="M9 2.5v3h3" />
                                                                </svg>
                                                            </span>
                                                            <span className="ui-search__t">
                                                                <b>SOP-BT-01</b> · Rung bất thường
                                                            </span>
                                                            <span className="ui-search__m">Tài liệu</span>
                                                        </li>
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <span className="t-card">Trợ lý AI của nhà máy</span>
                                    <span className="t-small muted">Trả lời từ SOP và lịch sử sửa máy, luôn kèm nguồn</span>
                                </a>
                            </div>
                        </div>
                    </div>

                    <div className="nav__item">
                        <a className="nav__link" href="#tro-ly-ai">
                            Trợ lý AI
                        </a>
                    </div>
                    <div className="nav__item">
                        <a className="nav__link" href="#tinh-nang">
                            Tính năng
                        </a>
                    </div>
                    <div className="nav__item">
                        <a className="nav__link" href="#quy-trinh">
                            Quy trình
                        </a>
                    </div>
                    <div className="nav__item">
                        <a className="nav__link" href="#faq">
                            Hỏi đáp
                        </a>
                    </div>
                </nav>

                <div className="nav__actions">
                    <Link className="nav__link" to="/login">
                        Đăng nhập
                    </Link>
                    <Link className="btn btn--primary" to="/register">
                        Bắt đầu sử dụng
                    </Link>
                </div>

                <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Mở menu">
                    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                        <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                </button>
            </div>
        </header>
    );
}
