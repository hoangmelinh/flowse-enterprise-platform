/** Tệp tải lên lưu là "<thời điểm>-<16 ký tự ngẫu nhiên>-<tên gốc>"; khi hiện chỉ giữ tên gốc. */
export const displayFileName = (name?: string | null) => (name || 'Tệp đính kèm').replace(/^\d+-[0-9a-f]{16}-/, '');

/** Link mở bằng trình duyệt: /uploads cần đăng nhập mà trình duyệt không gửi được header, nên gắn ?token= (backend chấp nhận). */
export const fileLink = (fileBase: string, path: string, token?: string | null) =>
  /^https?:\/\//.test(path) ? path : `${fileBase}${encodeURI(path.startsWith('/') ? path : `/${path}`)}${token ? `?token=${encodeURIComponent(token)}` : ''}`;

/** Ảnh trên máy chủ Flowse thì hiện ngay trong chat; link ngoài (Drive...) và tệp khác hiện thành ô bấm để mở. */
export const isInlineImage = (type?: string | null, path?: string | null) => !!type?.startsWith('image/') && !!path && !/^https?:\/\//.test(path);
