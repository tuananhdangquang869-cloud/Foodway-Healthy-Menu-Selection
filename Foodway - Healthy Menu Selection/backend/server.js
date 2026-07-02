import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from './config/db.js';
import Stripe from 'stripe';

dotenv.config();

const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const PORT = process.env.PORT || 5001;

// 🔥 BỔ SUNG 1: Cấu hình CORS đọc động tên miền Frontend khi lên mây
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
app.use(cors({
    origin: frontendUrl,
    credentials: true
}));

app.use(express.json());

// 1. LÁ CHẮN BẢO MẬT JWT MIDDLEWARE
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: "🔒 Từ chối truy cập: Bạn cần đăng nhập!" });
    }

    jwt.verify(token, process.env.JWT_SECRET || 'foodway_secret_key_2026', (err, user) => {
        if (err) {
            return res.status(403).json({ error: "🚫 Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại." });
        }
        req.user = user;
        next();
    });
};

// 2. API ĐĂNG KÝ TÀI KHOẢN
app.post('/api/auth/signup', async (req, res) => {
    const { full_name, email, password, diet_type, allergies } = req.body;

    if (!full_name || !email || !password || !diet_type) {
        return res.status(400).json({ error: "Vui lòng điền đầy đủ các trường bắt buộc." });
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const hashedPassword = await bcrypt.hash(password, 10);

        const insertUserQuery = `
            INSERT INTO users (full_name, email, password_hash) 
            VALUES ($1, $2, $3) 
            RETURNING user_id;
        `;
        const userResult = await client.query(insertUserQuery, [full_name, email, hashedPassword]);
        const userId = userResult.rows[0].user_id;

        const insertProfileQuery = `
            INSERT INTO dietary_profiles (user_id, diet_type) VALUES ($1, $2);
        `;
        await client.query(insertProfileQuery, [userId, diet_type]);

        if (allergies && Array.isArray(allergies) && allergies.length > 0) {
            const insertAllergyQuery = `
                INSERT INTO user_allergies (user_id, allergen_name) VALUES ($1, $2);
            `;
            for (const allergen of allergies) {
                await client.query(insertAllergyQuery, [userId, allergen]);
            }
        }

        await client.query('COMMIT');
        return res.status(201).json({ message: "Đăng ký thành công!", userId: userId });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error);
        if (error.code === '23505') return res.status(409).json({ error: "Email này đã tồn tại." });
        return res.status(500).json({ error: "Lỗi hệ thống khi đăng ký tài khoản." });
    } finally {
        client.release();
    }
});

// 3. API ĐĂNG NHẬP TÀI KHOẢN
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const userQuery = `SELECT * FROM users WHERE email = $1;`;
        const result = await pool.query(userQuery, [email]);

        if (result.rows.length === 0) {
            return res.status(401).json({ error: "Email hoặc mật khẩu không chính xác." });
        }

        const user = result.rows[0];
        const isPasswordMatch = await bcrypt.compare(password, user.password_hash);

        if (!isPasswordMatch) {
            return res.status(401).json({ error: "Email hoặc mật khẩu không chính xác." });
        }

        const token = jwt.sign(
            { userId: user.user_id, email: user.email },
            process.env.JWT_SECRET || 'foodway_secret_key_2026',
            { expiresIn: '7d' }
        );

        return res.status(200).json({ token, email: user.email });
    } catch (error) {
        return res.status(500).json({ error: "Lỗi máy chủ khi xác thực." });
    }
});

// 4. API CẬP NHẬT HỒ SƠ SỨC KHỎE REAL-TIME
app.post('/api/user/profile/update', authenticateToken, async (req, res) => {
    const { diet_type, allergies } = req.body;
    const userId = req.user.userId;

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        await client.query(`UPDATE dietary_profiles SET diet_type = $1 WHERE user_id = $2;`, [diet_type, userId]);
        await client.query(`DELETE FROM user_allergies WHERE user_id = $1;`, [userId]);

        if (allergies && Array.isArray(allergies) && allergies.length > 0) {
            const insertAllergyQuery = `INSERT INTO user_allergies (user_id, allergen_name) VALUES ($1, $2);`;
            for (const allergen of allergies) {
                await client.query(insertAllergyQuery, [userId, allergen]);
            }
        }

        await client.query('COMMIT');
        return res.status(200).json({ success: true, message: "Đồng bộ hồ sơ thành công!" });
    } catch (error) {
        await client.query('ROLLBACK');
        return res.status(500).json({ error: "Không thể cập nhật hồ sơ." });
    } finally {
        client.release();
    }
});

// 5. API TẠO ĐƠN ĐẶT MÓN (Lưu bảng Orders)
app.post('/api/orders/create', authenticateToken, async (req, res) => {
    const { cart_items, total_price } = req.body;
    const userId = req.user.userId;

    if (!cart_items || cart_items.length === 0) {
        return res.status(400).json({ error: "Giỏ hàng rỗng." });
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const insertOrderQuery = `
            INSERT INTO orders (user_id, total_price, status) VALUES ($1, $2, 'Processing') RETURNING order_id;
        `;
        const orderResult = await client.query(insertOrderQuery, [userId, total_price]);
        const orderId = orderResult.rows[0].order_id;

        const insertItemQuery = `INSERT INTO order_items (order_id, meal_id, quantity, price) VALUES ($1, $2, $3, $4);`;
        for (const item of cart_items) {
            await client.query(insertItemQuery, [orderId, item.meal_id, item.quantity, item.price]);
        }

        await client.query('COMMIT');
        return res.status(201).json({ success: true, orderId });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error);
        return res.status(500).json({ error: "Lỗi hệ thống khi ghi nhận đơn hàng." });
    } finally {
        client.release();
    }
});

// 6. API TẠO PHIÊN THANH TOÁN STRIPE ĐỘNG (Gộp cả mua hàng đa loại giá lẫn nâng cấp VIP)
app.post('/api/payment/create-checkout-session', async (req, res) => {
    try {
        const { email, cart_items } = req.body;
        let line_items = [];
        let sessionMode = 'payment';

        if (cart_items && cart_items.length > 0) {
            line_items = cart_items.map(item => ({
                price_data: {
                    currency: 'usd',
                    product_data: { name: item.name },
                    unit_amount: Math.round(Number(item.price) * 100),
                },
                quantity: item.quantity,
            }));
        } else {
            sessionMode = 'subscription';
            line_items = [{
                price_data: {
                    currency: 'usd',
                    product_data: { name: 'Foodway VIP Premium Plan' },
                    unit_amount: 999,
                    recurring: { interval: 'month' }
                },
                quantity: 1
            }];
        }

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: line_items,
            mode: sessionMode,
            customer_email: email,
            metadata: { userId: email },
            // 🔥 BỔ SUNG 2: Đổi link hướng về frontendUrl động để không bị kẹt ở localhost
            success_url: `${frontendUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${frontendUrl}/`
        });

        return res.status(200).json({ url: session.url });
    } catch (error) {
        console.error('Stripe Session Error:', error);
        return res.status(500).json({ error: "Lỗi tạo session thanh toán từ cổng Stripe." });
    }
});

// 7. API XÁC THỰC HOÁ ĐƠN STRIPE
app.get('/api/payment/verify-session', async (req, res) => {
    const { session_id } = req.query;
    try {
        const session = await stripe.checkout.sessions.retrieve(session_id);
        if (session.payment_status === 'paid') {
            await pool.query(`UPDATE users SET is_premium = true WHERE email = $1;`, [session.metadata.userId]);
            return res.status(200).json({ success: true });
        }
        return res.status(400).json({ success: false });
    } catch (error) {
        console.error('Verify Session Error:', error);
        return res.status(500).json({ error: "Lỗi hệ thống khi xác thực hóa đơn." });
    }
});

// 8. API THUẬT TOÁN LỌC MÓN ĂN CHUẨN 3NF
app.get('/api/meals/curated/:email', authenticateToken, async (req, res) => {
    try {
        const userQuery = `
            SELECT u.user_id, u.is_premium, dp.diet_type 
            FROM users u JOIN dietary_profiles dp ON u.user_id = dp.user_id WHERE u.email = $1;
        `;
        const profileRes = await pool.query(userQuery, [req.params.email]);
        if (profileRes.rows.length === 0) return res.status(404).json({ error: "Không tìm thấy user." });

        const { user_id, is_premium, diet_type } = profileRes.rows[0];
        const allergiesRes = await pool.query(`SELECT allergen_name FROM user_allergies WHERE user_id = $1;`, [user_id]);
        const userAllergies = allergiesRes.rows.map(row => row.allergen_name);

        let curatedQuery = `SELECT DISTINCT m.* FROM meals m WHERE m.diet_type = $1`;
        const queryParams = [diet_type];

        if (userAllergies.length > 0) {
            curatedQuery += ` AND m.meal_id NOT IN (SELECT meal_id FROM meal_allergens WHERE allergen_name = ANY($2))`;
            queryParams.push(userAllergies);
        }

        const mealsRes = await pool.query(curatedQuery, queryParams);
        return res.status(200).json({
            isPremiumUser: is_premium,
            dietType: diet_type,
            allergiesExcluded: userAllergies,
            totalMealsFound: mealsRes.rows.length,
            meals: mealsRes.rows
        });
    } catch (error) {
        return res.status(500).json({ error: "Lỗi chạy thuật toán thực đơn." });
    }
});

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));