import express from "express";
import http from "http";
import cors from "cors";
import dotenv from "dotenv";
import con from "./config/connect.js";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import {
  authRoutes,
  userRoutes,
  workspacesRoutes,
  spaceRoutes,
  taskRoutes,
  taskStatusRoutes,
  milestoneRoutes,
  sprintRoutes,
  notificationRoutes,
  timeLogRoutes,
  activityLogRoutes,
  folderRoutes,
  listRoutes,
  memberRoutes,
  aiRoutes,
  messageRoutes,
  uploadRoutes,
  departmentRoutes,
  workflowRoutes,
  approvalRoutes,
  assetRoutes,
  incidentRoutes,
  syncRoutes,
  inspectionRoutes,
  workItemRoutes,
  knowledgeRoutes,
} from "./routes/index.js";
import { protectedRoute } from "./middlewares/authMiddlewares.js";
import { globalErrorHandler, notFoundHandler } from "./middlewares/errorMiddleware.js";
import { generalLimiter } from "./middlewares/rateLimitMiddleware.js";

dotenv.config();

const requiredEnv = ["ACCESS_TOKEN_SECRET", "EMAIL_TOKEN_SECRET"];
const missingEnv = requiredEnv.filter((key) => !process.env[key]);
if (missingEnv.length > 0) {
  throw new Error(`Missing required environment variables: ${missingEnv.join(", ")}`);
}

const app = express();
const PORT = process.env.PORT || 5001;
const HOST = process.env.HOST || "0.0.0.0";

//middleware
const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.CMS_URL,
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
].filter(Boolean);

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
  next();
});

app.use(
  cors({
    origin: function (origin, callback) {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
      ) {
        callback(null, true);
      } else {
        callback(new Error("Blocked by CORS"));
      }
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(generalLimiter);

//public route
import fs from 'fs';
import path from 'path';
const localUploads = path.resolve(process.cwd(), 'uploads');
const parentUploads = path.resolve(process.cwd(), '..', 'uploads');
if (!fs.existsSync(localUploads)) fs.mkdirSync(localUploads, { recursive: true });
// Tệp tải lên chỉ mở khi đã đăng nhập: header Bearer, hoặc ?token= cho thẻ <img> / <Image> không gửi được header.
// shortcut: chưa kiểm tra tệp thuộc workspace nào (tên tệp ngẫu nhiên nên khó đoán); token trong URL có thể lọt vào log,
// đổi sang URL ký có hạn khi chuyển ảnh lên Supabase Storage.
const requireFileAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1] || req.query.token;
  try {
    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    return next();
  } catch {
    return res.status(401).json({ message: 'Cần đăng nhập để xem tệp' });
  }
};
// Chỉ ảnh được hiển thị trong trình duyệt; HTML/SVG/PDF tải lên luôn tải xuống, không chạy trên domain backend
const fileHeaders = {
  setHeaders: (res, filePath) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (!/\.(webp|png|jpe?g|gif)$/i.test(filePath)) res.setHeader('Content-Disposition', 'attachment');
  },
};
app.use('/uploads', requireFileAuth, express.static(localUploads, fileHeaders));
if (fs.existsSync(parentUploads)) {
  app.use('/uploads', requireFileAuth, express.static(parentUploads, fileHeaders));
}
app.use('/uploads', (req, res) => res.status(404).json({ message: 'Không tìm thấy tệp' }));

app.get("/db-health", async (req, res) => {
  try {
    const result = await con.query("SELECT NOW()");

    res.json({
      status: "OK",
      database: "connected",
      time: result.rows[0].now,
    });
  } catch (error) {
    res.status(500).json({
      status: "ERROR",
      database: "not connected",
      error: error.message,
    });
  }
});
app.use("/api/v1/auth", authRoutes);
app.use('/api/v1/members', memberRoutes);

//private route
app.use(protectedRoute);
app.use("/api/v1/upload", uploadRoutes);
app.use("/api/v1/ai", aiRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/workspaces", workspacesRoutes);
app.use("/api/v1/spaces", spaceRoutes);
app.use("/api/v1/tasks", taskRoutes);
app.use("/api/v1/statuses", taskStatusRoutes);
app.use("/api/v1/milestones", milestoneRoutes);
app.use("/api/v1/sprints", sprintRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/timelogs", timeLogRoutes);
app.use("/api/v1/activities", activityLogRoutes);
app.use("/api/v1/folders", folderRoutes);
app.use("/api/v1/lists", listRoutes);
app.use('/api/v1/messages', messageRoutes);
app.use('/api/v1/departments', departmentRoutes);
app.use('/api/v1/workflows', workflowRoutes);
app.use('/api/v1/approvals', approvalRoutes);
app.use('/api/v1/assets', assetRoutes);
app.use('/api/v1/incidents', incidentRoutes);
app.use('/api/v1/sync', syncRoutes);
app.use('/api/v1/inspections', inspectionRoutes);
app.use('/api/v1/work-items', workItemRoutes);
app.use('/api/v1/knowledge', knowledgeRoutes);

// ── 404 handler (đặt sau tất cả routes) ────────────────────────
app.use(notFoundHandler);

// ── Global error handler (đặt cuối cùng) ────────────────────────
app.use(globalErrorHandler);

import SlaMonitorWorker from "./services/slaMonitorWorker.js";
import socketService from "./services/socketService.js";
import { warmUpEmbeddings } from "./services/embeddingService.js";

const server = http.createServer(app);
socketService.init(server, allowedOrigins);

// Test import `app` rồi tự mở cổng ngẫu nhiên; không chạy worker SLA
if (process.env.NODE_ENV !== 'test') {
  server.listen(PORT, HOST, () => {
    console.log(`Server is running on ${HOST}:${PORT} (HTTP + Socket.IO)`);
    // Khởi động bộ quét giám sát SLA định kỳ
    SlaMonitorWorker.start(60000);
    // Nạp sẵn model embedding cho Flowse AI (RAG); lỗi thì chỉ cảnh báo, server vẫn chạy
    if (process.env.RAG_WARMUP !== 'false') warmUpEmbeddings();
  });
}

export { app, server };
