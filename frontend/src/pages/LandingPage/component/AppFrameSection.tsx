export default function AppFrameSection() {
    return (
        <section className="section" id="giao-dien" aria-labelledby="app-frame-h">
            <div className="wrap">
                <div className="grid grid--top">
                    <h2 id="app-frame-h" className="span-5">
                        Mọi đầu việc văn phòng và xưởng máy chung một hàng đợi.
                    </h2>
                    <div className="span-6 start-7 stack-4">
                        <p className="t-lead">
                            Từ việc hằng ngày ở văn phòng đến sự cố dây chuyền và phiếu xin vật tư, quản lý thấy ai đang làm gì, việc nào sắp trễ hạn và ai đã duyệt, trên cùng một màn hình.
                        </p>
                        <a className="link" href="#quy-trinh">
                            Xem quy trình xử lý
                        </a>
                    </div>
                </div>

                <div
                    className="ui app fill"
                    role="img"
                    aria-label="Cửa sổ Flowse hiển thị hàng đợi công việc bên trái và luồng xử lý sự cố kèm đề xuất vật tư bên phải"
                    data-ui-pause-host=""
                >
                    <div className="app__pane app__pane--list">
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
                                    Công việc <i>/</i> <b>Nhà máy Bình Dương</b>
                                </span>
                            </div>
                            <div className="ui-win__body">
                                <nav className="ui-win__side" aria-hidden="true">
                                    <span className="ui-win__nav is-on">Tất cả<em>24</em></span>
                                    <span className="ui-win__nav">Sự cố<em>6</em></span>
                                    <span className="ui-win__nav">Kiểm tra<em>5</em></span>
                                    <span className="ui-win__nav">Vật tư<em>3</em></span>
                                    <span className="ui-win__label">Phân hệ</span>
                                    <span className="ui-win__nav"><span className="ui-win__hash">#</span>sla-60p</span>
                                    <span className="ui-win__nav"><span className="ui-win__hash">#</span>qr-asset</span>
                                </nav>
                                <div className="ui-win__main">
                                    <div className="ui-win__cols" aria-hidden="true">
                                        <span>Phụ trách</span>
                                        <span>Mã & Nội dung</span>
                                        <span>Trạng thái</span>
                                    </div>
                                    <ul className="ui-win__rows">
                                        <li className="ui-win__row is-sel" data-row="">
                                            <span className="ui-avatar" data-tone="1">HN</span>
                                            <span className="ui-win__who">Hoàng Nam</span>
                                            <span className="ui-win__sub">SC-204 · CNC-04 lỗi dầu thủy lực</span>
                                            <span className="ui-win__st is-work" data-st="">Đang xử lý</span>
                                        </li>
                                        <li className="ui-win__row" data-row="">
                                            <span className="ui-avatar" data-tone="4">QB</span>
                                            <span className="ui-win__who">Quốc Bảo</span>
                                            <span className="ui-win__sub">VT-089 · Xuất 2 bạc đạn SKF 6205</span>
                                            <span className="ui-win__st is-you" data-st="">Cần duyệt</span>
                                        </li>
                                        <li className="ui-win__row" data-row="">
                                            <span className="ui-avatar" data-tone="3">TH</span>
                                            <span className="ui-win__who">Thu Hà</span>
                                            <span className="ui-win__sub">KT-112 · Checklist an toàn tổ đóng gói</span>
                                            <span className="ui-win__st" data-st="">Đang mở</span>
                                        </li>
                                        <li className="ui-win__row" data-row="">
                                            <span className="ui-avatar" data-tone="2">MA</span>
                                            <span className="ui-win__who">Minh Anh</span>
                                            <span className="ui-win__sub">DA-310 · Điều phối ca bảo trì tuần 49</span>
                                            <span className="ui-win__st" data-st="">Đang mở</span>
                                        </li>
                                        <li className="ui-win__row" data-row="">
                                            <span className="ui-avatar" data-tone="5">ĐT</span>
                                            <span className="ui-win__who">Đức Thịnh</span>
                                            <span className="ui-win__sub">BT-018 · Bảo dưỡng định kỳ máy nén #2</span>
                                            <span className="ui-win__st is-done" data-st="">Đã xong</span>
                                        </li>
                                        <li className="ui-win__row" data-row="">
                                            <span className="ui-avatar" data-tone="1">NM</span>
                                            <span className="ui-win__who">Ngọc Mai</span>
                                            <span className="ui-win__sub">YC-261 · Bổ sung cảm biến tiệm cận</span>
                                            <span className="ui-win__st is-you" data-st="">Cần duyệt</span>
                                        </li>
                                        <li className="ui-win__row" data-row="">
                                            <span className="ui-avatar" data-tone="3">VD</span>
                                            <span className="ui-win__who">Văn Dũng</span>
                                            <span className="ui-win__sub">SC-201 · Rò rỉ đường ống khí khu B</span>
                                            <span className="ui-win__st is-done" data-st="">Đã xong</span>
                                        </li>
                                        <li className="ui-win__row" data-row="">
                                            <span className="ui-avatar" data-tone="4">HY</span>
                                            <span className="ui-win__who">Hải Yến</span>
                                            <span className="ui-win__sub">KT-108 · Đo rung động băng tải số 3</span>
                                            <span className="ui-win__st is-done" data-st="">Đã xong</span>
                                        </li>
                                        <li className="ui-win__row" data-row="">
                                            <span className="ui-avatar" data-tone="2">TT</span>
                                            <span className="ui-win__who">Thanh Tùng</span>
                                            <span className="ui-win__sub">NV-144 · Đồng bộ tem QR xưởng khuôn</span>
                                            <span className="ui-win__st" data-st="">Đang mở</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="app__pane app__pane--open" data-ui-loop="">
                        <div className="ui ui-panel ui-chat" data-ui="chat">
                            <div className="ui-head">
                                <span className="ui-agent" aria-hidden="true" />
                                <div className="ui-title">SC-204 · CNC-04 trục chính</div>
                                <span className="ui-chat__online">Hạn 60 phút</span>
                                <span className="ui-spacer" />
                            </div>
                            <div className="ui-chat__body">
                                <div className="ui-chat__day">Hôm nay · 08:42 · Quét từ QR-CNC04</div>
                                <div className="ui-msg ui-msg--me" data-chat-q="">
                                    <span className="ui-msg__text">
                                        Bạc đạn trục Y bị rơ, cần xin 2 vòng bi SKF 6205 từ kho.
                                    </span>
                                </div>
                                <div className="ui-msg ui-msg--bot" data-chat-a="">
                                    <span className="ui-agent ui-msg__av" aria-hidden="true" />
                                    <span className="ui-msg__col">
                                        <span className="ui-chat__typing" aria-hidden="true">
                                            <i />
                                            <i />
                                            <i />
                                        </span>
                                        <span className="ui-chat__answer">
                                            Đã tạo phiếu xin vật tư <b>VT-089</b> cho SC-204. Trong lúc <b>chờ linh kiện</b>, hạn xử lý tạm ngừng tính giờ.
                                        </span>
                                        <span className="ui-chat__srcs">
                                            <span className="ui-chat__src">Sự cố SC-204</span>
                                            <span className="ui-chat__src">Phiếu VT-089 · Chờ duyệt</span>
                                        </span>
                                    </span>
                                </div>
                                <div className="ui-msg ui-msg--me">
                                    <span className="ui-msg__text">
                                        Quản lý Quốc Bảo đã duyệt xuất kho lúc 09:05. Tiếp tục sửa chữa.
                                    </span>
                                </div>
                                <div className="ui-msg ui-msg--bot">
                                    <span className="ui-agent ui-msg__av" aria-hidden="true" />
                                    <span className="ui-msg__col">
                                        <span className="ui-chat__answer">
                                            Kho đã giao linh kiện. Sự cố trở lại <b>Đang sửa</b>, hạn xử lý tính giờ tiếp và mọi bước đều được lưu lịch sử.
                                        </span>
                                    </span>
                                </div>
                            </div>
                            <div className="ui-chat__input">
                                <span className="ui-chat__ph">Ghi nhận hiện trường hoặc cập nhật trạng thái...</span>
                                <span className="ui-chat__send" aria-hidden="true">
                                    <svg viewBox="0 0 16 16" width="14" height="14">
                                        <path
                                            d="M8 13V3.5M3.8 7.5 8 3.3l4.2 4.2"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.7"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
