import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

// Khởi tạo connection pool tới Neon
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false // Bắt buộc phải có khi kết nối với Neon
    }
});

// Hứng lỗi ngắt kết nối ngầm từ Neon để tránh sập server Node.js
pool.on('error', (err, client) => {
    console.log('⚠️ Neon vừa ngắt một kết nối rảnh rỗi (Độ trễ tự động của Cloud DB).');
});

// Kiểm tra kết nối ban đầu lúc khởi động
pool.connect((err, client, release) => {
    if (err) {
        return console.error('❌ Neon Database connection failure:', err.stack);
    }
    console.log('✨ Successfully connected to your Neon Cloud Database!');
    release(); // Trả kết nối lại cho pool quản lý
});

export default pool;