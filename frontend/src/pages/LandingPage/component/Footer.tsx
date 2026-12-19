import { Link } from 'react-router-dom';
import { FlowseLogo } from '@/components/FlowseLogo';

export default function Footer() {
    return (
        <footer className="footer closing footer--dark ground-inverse" id="lien-he" aria-labelledby="close-h">
            <div className="wrap">
                <div className="closing__cta close--type">
                    <div className="section-head">
                        <h2 id="close-h">Đưa xưởng và văn phòng vào một quy trình</h2>
                        <p>Thiết lập workspace, gắn tem QR thiết bị và phân quyền phê duyệt ngay trên trình duyệt.</p>
                    </div>
                    <Link className="btn btn--primary btn--xl btn--wide" to="/register">
                        Bắt đầu sử dụng
                        <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
                            <path className="m-arrow__stem" d="M1 6h8" />
                            <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
                        </svg>
                    </Link>
                </div>

                <div className="closing__links">
                    <div className="grid">
                        <div className="span-4 stack-4">
                            <a className="nav__logo" href="#top">
                                <FlowseLogo size={32} />
                                <span>Flowse</span>
                            </a>
                            <p className="footer__lede">Điều phối dự án và hiện trường sản xuất.</p>
                        </div>

                        <div className="span-2 footer__col">
                            <h3>Sản phẩm</h3>
                            <ul>
                                <li><a href="#giao-dien">Bảng điều phối</a></li>
                                <li><a href="#tinh-nang">Nhắc hạn xử lý</a></li>
                            </ul>
                        </div>

                        <div className="span-2 footer__col">
                            <h3>Hiện trường</h3>
                            <ul>
                                <li><a href="#quy-trinh">Quét mã QR</a></li>
                                <li><a href="#quy-trinh">Kiểm tra thiết bị</a></li>
                            </ul>
                        </div>

                        <div className="span-2 footer__col">
                            <h3>Quy trình</h3>
                            <ul>
                                <li><a href="#tam-nhin">Vòng đời việc</a></li>
                                <li><a href="#faq">Đồng bộ offline</a></li>
                            </ul>
                        </div>

                        <div className="span-2 footer__col">
                            <h3>Tài khoản</h3>
                            <ul>
                                <li><Link to="/login">Đăng nhập</Link></li>
                                <li><Link to="/register">Bắt đầu sử dụng</Link></li>
                            </ul>
                        </div>
                    </div>

                    <div className="footer__legal">
                        <span>
                            &copy; 2026 Flowse &nbsp; <Link to="/login">Đăng nhập</Link>
                        </span>
                        <div className="socials" />
                    </div>
                </div>
            </div>
        </footer>
    );
}
