import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Form, Input, Modal, Select, Tag, Upload, message } from 'antd';
import type { UploadFile } from 'antd';
import { BookOpen, RefreshCw, Search, Trash2, UploadCloud, Wrench } from 'lucide-react';
import {
    deleteKnowledgeDoc,
    getAssets,
    getDepartments,
    getKnowledgeDocs,
    searchKnowledge,
    syncKnowledgeIncidents,
    uploadKnowledgeDoc,
    type CmsAsset,
    type CmsDepartment,
    type CmsKnowledgeDoc,
    type CmsKnowledgeSource,
} from '@/api/cmsApi';
import { useCmsAuth } from '@/context/CmsAuthContext';
import { getApiErrorMessage } from '@/utils/error';
import { DataTable, EmptyState, ErrorState, PageHeader, StatusBadge, confirmAction } from '@/components/ui';

const ACCEPT = '.pdf,.docx,.txt,.md,.csv';

/** Kho tri thức cho Flowse AI: nạp SOP, sổ tay máy, quy định; đưa lịch sử sửa chữa vào kho; thử tìm như AI tìm. */
export default function KnowledgeBasePage() {
    const { currentWorkspaceId } = useCmsAuth();
    const [docs, setDocs] = useState<CmsKnowledgeDoc[]>([]);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [uploadOpen, setUploadOpen] = useState(false);
    const [files, setFiles] = useState<UploadFile[]>([]);
    const [uploading, setUploading] = useState(false);
    const [syncing, setSyncing] = useState(false);
    const [departments, setDepartments] = useState<CmsDepartment[]>([]);
    const [assets, setAssets] = useState<CmsAsset[]>([]);
    const [query, setQuery] = useState('');
    const [searching, setSearching] = useState(false);
    const [result, setResult] = useState<{ sources: CmsKnowledgeSource[]; confident: boolean } | null>(null);
    const [form] = Form.useForm();

    const load = useCallback(async () => {
        if (!currentWorkspaceId) return;
        try {
            setLoading(true);
            setErrorMsg(null);
            setDocs((await getKnowledgeDocs()).data);
        } catch (err) {
            setErrorMsg(getApiErrorMessage(err, 'Không tải được kho tri thức'));
        } finally {
            setLoading(false);
        }
    }, [currentWorkspaceId]);

    useEffect(() => {
        load();
    }, [load]);

    // Tài liệu đang xử lý (đọc, chia đoạn, embed ở server): tải lại cho tới khi xong
    useEffect(() => {
        if (!docs.some((d) => d.status === 'PROCESSING')) return;
        const t = setTimeout(load, 3000);
        return () => clearTimeout(t);
    }, [docs, load]);

    const openUpload = async () => {
        setUploadOpen(true);
        try {
            const [d, a] = await Promise.all([getDepartments(currentWorkspaceId), getAssets(currentWorkspaceId)]);
            setDepartments(d.data || []);
            setAssets(a.data || []);
        } catch {
            // Không có danh sách phòng ban / thiết bị vẫn nạp được tài liệu chung
        }
    };

    const submitUpload = async (values: { title?: string; department_id?: number; asset_id?: number }) => {
        const file = files[0]?.originFileObj;
        if (!file) return message.error('Chọn tệp tài liệu');
        try {
            setUploading(true);
            await uploadKnowledgeDoc({ file, ...values });
            message.success('Đã nhận tài liệu, đang xử lý');
            setUploadOpen(false);
            setFiles([]);
            form.resetFields();
            load();
        } catch (err) {
            message.error(getApiErrorMessage(err, 'Không nạp được tài liệu'));
        } finally {
            setUploading(false);
        }
    };

    const sync = async () => {
        try {
            setSyncing(true);
            const { data } = await syncKnowledgeIncidents();
            message.success(data.pending ? `Đã nạp ${data.indexed}/${data.pending} sự cố đã sửa` : 'Lịch sử sửa chữa đã cập nhật đầy đủ');
            load();
        } catch (err) {
            message.error(getApiErrorMessage(err, 'Không đồng bộ được lịch sử sửa chữa'));
        } finally {
            setSyncing(false);
        }
    };

    const remove = (d: CmsKnowledgeDoc) =>
        confirmAction({
            title: 'Xóa tài liệu khỏi kho tri thức?',
            content: `Flowse AI sẽ không dùng "${d.title}" để trả lời nữa.`,
            okText: 'Xóa',
            danger: true,
            onConfirm: async () => {
                try {
                    await deleteKnowledgeDoc(d.doc_id);
                    message.success('Đã xóa tài liệu');
                    load();
                } catch (err) {
                    message.error(getApiErrorMessage(err, 'Không xóa được tài liệu'));
                }
            },
        });

    const runSearch = async () => {
        if (!query.trim()) return;
        try {
            setSearching(true);
            setResult((await searchKnowledge(query.trim())).data);
        } catch (err) {
            message.error(getApiErrorMessage(err, 'Không tìm được'));
        } finally {
            setSearching(false);
        }
    };

    const uploads = docs.filter((d) => d.source_type === 'UPLOAD');
    const incidents = docs.filter((d) => d.source_type === 'INCIDENT');

    return (
        <div className="space-y-6">
            <PageHeader
                title="Kho tri thức Flowse AI"
                description="Tài liệu nội bộ và lịch sử sửa chữa mà Flowse AI dùng để trả lời, kèm trích dẫn nguồn. Model embedding chạy trên máy chủ công ty, nội dung không gửi ra ngoài để lập chỉ mục."
                meta={<Tag>{`${uploads.length} tài liệu · ${incidents.length} lần sửa`}</Tag>}
                actions={
                    <div className="flex gap-2">
                        <Button icon={<RefreshCw size={14} />} loading={syncing} onClick={sync}>
                            Đồng bộ lịch sử sửa chữa
                        </Button>
                        <Button type="primary" icon={<UploadCloud size={14} />} onClick={openUpload}>
                            Nạp tài liệu
                        </Button>
                    </div>
                }
            />

            {!currentWorkspaceId ? (
                <EmptyState title="Chưa chọn Workspace" description="Vui lòng chọn Workspace ở thanh tiêu đề." />
            ) : errorMsg ? (
                <ErrorState message={errorMsg} onRetry={load} />
            ) : (
                <DataTable<CmsKnowledgeDoc>
                    rowKey="doc_id"
                    loading={loading && !docs.length}
                    dataSource={docs}
                    pagination={{ pageSize: 20 }}
                    columns={[
                        {
                            title: 'Tài liệu',
                            dataIndex: 'title',
                            render: (_, d) => (
                                <div className="flex items-start gap-2">
                                    {d.source_type === 'INCIDENT' ? <Wrench size={16} className="mt-0.5 shrink-0" /> : <BookOpen size={16} className="mt-0.5 shrink-0" />}
                                    <div>
                                        <div className="font-medium">{d.title}</div>
                                        <div className="text-xs text-[var(--text-secondary)]">
                                            {d.source_type === 'INCIDENT' ? 'Lịch sử sửa chữa' : d.file_name}
                                            {d.error ? ` · ${d.error}` : ''}
                                        </div>
                                    </div>
                                </div>
                            ),
                        },
                        { title: 'Phạm vi', render: (_, d) => [d.department_name ?? 'Toàn công ty', d.asset_code].filter(Boolean).join(' · ') },
                        { title: 'Đoạn', dataIndex: 'chunk_count', width: 80 },
                        { title: 'Trạng thái', dataIndex: 'status', width: 130, render: (v) => <StatusBadge value={v} /> },
                        { title: 'Cập nhật', dataIndex: 'updated_at', width: 150, render: (v) => new Date(v).toLocaleString('vi-VN') },
                        {
                            title: '',
                            width: 60,
                            render: (_, d) => <Button type="text" danger aria-label={`Xóa ${d.title}`} icon={<Trash2 size={14} />} onClick={() => remove(d)} />,
                        },
                    ]}
                />
            )}

            <section className="space-y-3">
                <h2 className="text-base font-semibold">Thử tìm như Flowse AI</h2>
                <Input.Search
                    placeholder="Ví dụ: băng tải rung kêu lạch cạch thì kiểm tra gì?"
                    enterButton={<Search size={14} />}
                    loading={searching}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onSearch={runSearch}
                    maxLength={500}
                />
                {result ? (
                    result.sources.length ? (
                        <>
                            <Alert
                                type={result.confident ? 'success' : 'warning'}
                                showIcon
                                message={result.confident ? 'Đủ căn cứ: AI sẽ trả lời dựa trên các đoạn này.' : 'Chưa đủ căn cứ: AI sẽ báo không có trong tài liệu nội bộ.'}
                            />
                            <div className="space-y-2">
                                {result.sources.map((s) => (
                                    <div key={s.id} className="rounded-lg border border-[var(--border-subtle)] p-3">
                                        <div className="mb-1 flex flex-wrap items-center gap-2 text-sm font-medium">
                                            <Tag>{s.id}</Tag>
                                            {[s.title, s.heading, s.page ? `tr.${s.page}` : null].filter(Boolean).join(' · ')}
                                            <span className="text-xs font-normal text-[var(--text-secondary)]">
                                                {`tương đồng ${s.similarity ?? '—'} · trùng từ khóa ${Math.round((s.coverage ?? 0) * 100)}%`}
                                            </span>
                                        </div>
                                        <p className="whitespace-pre-line text-sm text-[var(--text-secondary)]">{s.content}</p>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <EmptyState title="Không tìm thấy đoạn nào" description="Kho chưa có tài liệu phù hợp với câu hỏi này." />
                    )
                ) : null}
            </section>

            <Modal title="Nạp tài liệu nội bộ" open={uploadOpen} onCancel={() => setUploadOpen(false)} onOk={() => form.submit()} okText="Nạp" confirmLoading={uploading} destroyOnHidden>
                <Form form={form} layout="vertical" onFinish={submitUpload}>
                    <Form.Item label="Tệp (PDF, DOCX, TXT, MD, CSV · tối đa 15MB)" required>
                        <Upload.Dragger accept={ACCEPT} maxCount={1} fileList={files} beforeUpload={() => false} onChange={({ fileList }) => setFiles(fileList.slice(-1))}>
                            <p className="py-2 text-sm">Kéo thả hoặc bấm để chọn tệp</p>
                        </Upload.Dragger>
                    </Form.Item>
                    <Form.Item label="Tiêu đề" name="title" extra="Bỏ trống thì dùng tên tệp">
                        <Input maxLength={255} placeholder="Ví dụ: SOP-BT-01 · Bảo trì băng tải con lăn" />
                    </Form.Item>
                    <Form.Item label="Phòng ban được xem" name="department_id" extra="Bỏ trống: mọi người trong công ty đều tra cứu được">
                        <Select allowClear placeholder="Toàn công ty" options={departments.map((d) => ({ value: d.department_id ?? d.id, label: d.name }))} />
                    </Form.Item>
                    <Form.Item label="Gắn với thiết bị" name="asset_id" extra="Câu hỏi về máy này sẽ ưu tiên tài liệu này">
                        <Select allowClear showSearch optionFilterProp="label" placeholder="Không gắn" options={assets.map((a) => ({ value: a.asset_id, label: `${a.asset_code} · ${a.name}` }))} />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
}
