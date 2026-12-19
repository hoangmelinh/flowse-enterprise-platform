import { newClient, applySchema, migrate } from './setup_db.js';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));

async function waitForDb(maxRetries = 10) {
  for (let i = 1; i <= maxRetries; i++) {
    const client = newClient();
    try {
      await client.connect();
      return client;
    } catch (err) {
      console.log(`[DockerBoot] Đang chờ PostgreSQL (${i}/${maxRetries}): ${err.message}`);
      try { await client.end(); } catch {}
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  throw new Error('[DockerBoot] Không kết nối được PostgreSQL sau nhiều lần thử.');
}

async function boot() {
  const client = await waitForDb();
  let shouldSeed = false;

  try {
    const { rows } = await client.query(
      "SELECT count(*)::int AS n FROM information_schema.tables WHERE table_schema = 'public'"
    );
    const tableCount = rows[0]?.n || 0;

    if (tableCount === 0) {
      console.log('[DockerBoot] Database trống — đang khởi tạo toàn bộ schema + migrations (001-016)...');
      const done = await applySchema(client);
      console.log(`[DockerBoot] Đã áp dụng ${done.length} file schema/migration.`);
      shouldSeed = true;
    } else {
      console.log(`[DockerBoot] Database đã có ${tableCount} bảng — đang chạy migrations 013+ (idempotent)...`);
      await migrate();
      const userCountRes = await client.query('SELECT count(*)::int AS n FROM users');
      shouldSeed = (userCountRes.rows[0]?.n || 0) === 0;
    }
  } finally {
    await client.end();
  }

  if (shouldSeed && process.env.AUTO_SEED_DEMO === 'true') {
    console.log('[DockerBoot] Đang nạp dữ liệu demo An Phát (AUTO_SEED_DEMO=true)...');
    const seedPath = path.resolve(here, 'seed_anphat.js');
    await execFileAsync('node', [seedPath], { env: process.env });
    console.log('[DockerBoot] Nạp dữ liệu demo hoàn tất.');
    // Kho tri thức mẫu cho Flowse AI (lần đầu tải model embedding ~120MB); lỗi thì chỉ cảnh báo, không chặn khởi động
    await execFileAsync('node', [path.resolve(here, 'seed_knowledge.js')], { env: process.env })
      .then(() => console.log('[DockerBoot] Đã nạp kho tri thức mẫu.'))
      .catch((err) => console.warn('[DockerBoot] Chưa nạp được kho tri thức mẫu:', err.message));
  }
}

boot()
  .then(() => {
    console.log('[DockerBoot] Database sẵn sàng.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('[DockerBoot] Lỗi khởi tạo database:', err);
    process.exit(1);
  });
