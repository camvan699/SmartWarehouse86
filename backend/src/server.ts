import express from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

// Nạp biến môi trường từ file .env
dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// 1. Kiểm tra trạng thái server
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Smart Warehouse API is running' });
});

// 2. API lấy danh sách sản phẩm (từ bảng items bạn đã seed)
app.get('/api/items', async (req, res) => {
  try {
    const items = await prisma.item.findMany();
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: 'Lỗi khi lấy dữ liệu từ SQL Server' });
  }
});

// 3. API lấy tồn kho (Inventory)
app.get('/api/inventory', async (req, res) => {
    try {
      const inventory = await prisma.inventory.findMany({
        include: {
          item: true, // Lấy kèm thông tin chi tiết của item
        }
      });
      res.json(inventory);
    } catch (error) {
      res.status(500).json({ error: 'Không thể truy xuất kho' });
    }
  });

// Khởi động server
app.listen(PORT, () => {
  console.log(`
  🚀 Server đang chạy tại: http://localhost:${PORT}
  🛠️ Test API Health: http://localhost:${PORT}/health
  📦 Test lấy Items: http://localhost:${PORT}/api/items
  `);
});