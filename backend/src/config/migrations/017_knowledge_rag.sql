-- Kho tri thức nội bộ cho Flowse AI (RAG): tài liệu tải lên (SOP, sổ tay máy, quy định) và sự cố đã sửa xong.
-- Mỗi đoạn thuộc đúng một workspace (và có thể một phòng ban) để lúc tìm lọc theo quyền ngay trong SQL.

CREATE TABLE IF NOT EXISTS knowledge_documents (
    doc_id SERIAL PRIMARY KEY,
    workspace_id INT NOT NULL REFERENCES workspaces(workspace_id) ON DELETE CASCADE,
    department_id INT REFERENCES departments(department_id) ON DELETE SET NULL,
    asset_id INT REFERENCES assets(asset_id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    source_type VARCHAR(20) NOT NULL CHECK (source_type IN ('UPLOAD', 'INCIDENT')),
    source_ref INT,                          -- incident_id khi source_type = INCIDENT
    file_name VARCHAR(255),
    mime_type VARCHAR(120),
    status VARCHAR(20) NOT NULL DEFAULT 'PROCESSING' CHECK (status IN ('PROCESSING', 'READY', 'FAILED')),
    error TEXT,
    chunk_count INT NOT NULL DEFAULT 0,
    created_by INT REFERENCES users(user_id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- Một sự cố chỉ có một tài liệu tri thức; sửa lại nguyên nhân thì ghi đè
CREATE UNIQUE INDEX IF NOT EXISTS uq_knowledge_incident ON knowledge_documents(source_ref) WHERE source_type = 'INCIDENT';
CREATE INDEX IF NOT EXISTS idx_knowledge_docs_ws ON knowledge_documents(workspace_id);

CREATE TABLE IF NOT EXISTS knowledge_chunks (
    chunk_id BIGSERIAL PRIMARY KEY,
    doc_id INT NOT NULL REFERENCES knowledge_documents(doc_id) ON DELETE CASCADE,
    workspace_id INT NOT NULL,
    department_id INT,
    asset_id INT,
    chunk_index INT NOT NULL,
    heading TEXT,
    page INT,
    content TEXT NOT NULL,
    -- Embedding multilingual-e5-small (384 chiều, đã chuẩn hóa). real[] chạy được trên mọi Postgres
    embedding REAL[] NOT NULL,
    -- Chữ đã bỏ dấu ở server (không cần extension unaccent), để tìm "vong bi" ra "vòng bi" và bắt đúng mã máy, mã vật tư
    tsv TSVECTOR NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_knowledge_chunks_scope ON knowledge_chunks(workspace_id, department_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_chunks_doc ON knowledge_chunks(doc_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_chunks_tsv ON knowledge_chunks USING GIN(tsv);

-- Có pgvector (Docker pgvector/pgvector, Supabase) thì thêm cột vector + chỉ mục HNSW; không có thì server tự tính cosine trên real[]
DO $$
BEGIN
    IF to_regtype('vector') IS NULL AND EXISTS (SELECT 1 FROM pg_available_extensions WHERE name = 'vector') THEN
        BEGIN
            CREATE EXTENSION IF NOT EXISTS vector;
        EXCEPTION WHEN insufficient_privilege THEN
            RAISE NOTICE 'Không đủ quyền bật pgvector, dùng real[]';
        END;
    END IF;
    IF to_regtype('vector') IS NOT NULL THEN
        EXECUTE 'ALTER TABLE knowledge_chunks ADD COLUMN IF NOT EXISTS embedding_v vector(384)';
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_knowledge_chunks_hnsw ON knowledge_chunks USING hnsw (embedding_v vector_cosine_ops)';
    END IF;
END $$;
