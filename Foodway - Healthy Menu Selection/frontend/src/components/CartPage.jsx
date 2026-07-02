import React, { useState } from 'react';

const CartPage = ({ userEmail, cart, setCart, navigateBack }) => {
          const [paymentMethod, setPaymentMethod] = useState('COD'); // COD or Stripe
          const [orderMessage, setOrderMessage] = useState('');
          const [orderLoading, setOrderLoading] = useState(false);

          // State lưu danh sách các `meal_id` được tích chọn thanh toán
          const [selectedItems, setSelectedItems] = useState(() => cart.map(item => item.meal_id));

          // 🔥 TÍNH NĂNG MỚI: Hàm cập nhật số lượng món ăn tùy ý (Hỗ trợ cả bấm nút và gõ số)
          const handleUpdateQuantity = (mealId, newQuantity) => {
                    // Không cho phép số lượng nhỏ hơn 1
                    if (newQuantity < 1) return;

                    setCart(cart.map(item =>
                              item.meal_id === mealId ? { ...item, quantity: parseInt(newQuantity) || 1 } : item
                    ));
          };

          // Hàm xử lý Bật/Tắt tích chọn checkbox của từng món ăn
          const handleToggleSelect = (mealId) => {
                    if (selectedItems.includes(mealId)) {
                              setSelectedItems(selectedItems.filter(id => id !== mealId));
                    } else {
                              setSelectedItems([...selectedItems, mealId]);
                    }
          };

          // Lọc ra danh sách món được chọn và tính tiền tự động nhảy số theo Số Lượng mới
          const selectedCartItems = cart.filter(item => selectedItems.includes(item.meal_id));
          const totalCartPrice = selectedCartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2);

          const removeFromCart = (mealId) => {
                    setCart(cart.filter(item => item.meal_id !== mealId));
                    setSelectedItems(selectedItems.filter(id => id !== mealId));
          };

          const handleCheckout = async () => {
                    if (selectedCartItems.length === 0) {
                              setOrderMessage('⚠️ Vui lòng tích chọn ít nhất 1 món ăn để thanh toán.');
                              return;
                    }

                    setOrderLoading(true);

                    if (paymentMethod === 'Stripe') {
                              setOrderMessage('🔄 Đang kết nối tới cổng thanh toán Stripe...');
                              try {
                                        const response = await fetch('http://localhost:5001/api/payment/create-checkout-session', {
                                                  method: 'POST',
                                                  headers: { 'Content-Type': 'application/json' },
                                                  body: JSON.stringify({
                                                            userId: userEmail,
                                                            email: userEmail,
                                                            cart_items: selectedCartItems // Truyền danh sách kèm số lượng chuẩn lên Stripe
                                                  })
                                        });
                                        const resData = await response.json();
                                        if (response.ok && resData.url) {
                                                  localStorage.setItem('foodway_cart_pending_items', JSON.stringify(selectedItems));
                                                  window.location.href = resData.url;
                                        } else {
                                                  setOrderMessage('❌ Không thể khởi tạo phiên thanh toán quốc tế.');
                                        }
                              } catch (err) { setOrderMessage('❌ Lỗi kết nối cổng thanh toán.'); }
                              finally { setOrderLoading(false); }
                    } else {
                              // XỬ LÝ THANH TOÁN TIỀN MẶT (COD)
                              setOrderMessage('🔄 Hệ thống đang ghi nhận đơn hàng COD...');
                              try {
                                        const token = localStorage.getItem('foodway_token');
                                        const response = await fetch('http://localhost:5001/api/orders/create', {
                                                  method: 'POST',
                                                  headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                                                  body: JSON.stringify({
                                                            cart_items: selectedCartItems,
                                                            total_price: totalCartPrice
                                                  })
                                        });
                                        if (response.ok) {
                                                  setOrderMessage('✅ Đặt hàng thành công! 🍲 Nhà bếp đang chuẩn bị món ăn COD cho bạn.');
                                                  const remainingItems = cart.filter(item => !selectedItems.includes(item.meal_id));
                                                  setCart(remainingItems);
                                                  setTimeout(() => { setOrderMessage(''); navigateBack(); }, 3500);
                                        } else { setOrderMessage(`❌ Lỗi đồng bộ dữ liệu hóa đơn.`); }
                              } catch (err) { setOrderMessage('❌ Lỗi kết nối mạng.'); }
                              finally { setOrderLoading(false); }
                    }
          };

          return (
                    <div style={{ maxWidth: '800px', margin: '40px auto', padding: '0 20px', fontFamily: 'system-ui, sans-serif' }}>

                              <button onClick={navigateBack} style={{ backgroundColor: 'transparent', border: 'none', color: '#00cc66', cursor: 'pointer', fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                        ⬅️ Quay lại thực đơn
                              </button>

                              <h1 style={{ color: '#fff', margin: '0 0 30px 0', fontSize: '2.2rem' }}>🛒 Giỏ Hàng Của Bạn</h1>

                              {cart.length === 0 ? (
                                        <div style={{ backgroundColor: '#fff', borderRadius: '16px', padding: '60px 20px', textAlign: 'center', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
                                                  <div style={{ fontSize: '4rem', marginBottom: '15px' }}>📦</div>
                                                  <h3 style={{ color: '#333', margin: '0 0 10px 0' }}>Giỏ hàng trống trơn</h3>
                                                  <p style={{ color: '#666', marginBottom: '25px' }}>Hãy quay lại thực đơn để chọn những đĩa thức ăn sạch healthy nhé!</p>
                                                  <button onClick={navigateBack} style={{ padding: '12px 24px', backgroundColor: '#00cc66', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>Quay lại Chọn Món</button>
                                        </div>
                              ) : (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>

                                                  {/* DANH SÁCH MÓN ĂN */}
                                                  <div style={{ backgroundColor: '#fff', borderRadius: '16px', padding: '25px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
                                                            {cart.map((item) => (
                                                                      <div key={item.meal_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 0', borderBottom: '1px solid #f1f1f1' }}>

                                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                                                                          <input
                                                                                                    type="checkbox"
                                                                                                    checked={selectedItems.includes(item.meal_id)}
                                                                                                    onChange={() => handleToggleSelect(item.meal_id)}
                                                                                                    style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: '#00cc66' }}
                                                                                          />
                                                                                          <div>
                                                                                                    <h4 style={{ margin: '0 0 5px 0', color: '#222', fontSize: '1.1rem', textDecoration: selectedItems.includes(item.meal_id) ? 'none' : 'line-through', color: selectedItems.includes(item.meal_id) ? '#222' : '#aaa' }}>
                                                                                                              {item.name}
                                                                                                    </h4>

                                                                                                    {/* 🔥 BỘ ĐIỀU KHIỂN SỐ LƯỢNG MỚI - ĐÃ FIX LỖI TÀNG HÌNH SỐ */}
                                                                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                                                                                                              <span style={{ color: '#666', fontSize: '0.95rem', marginRight: '4px' }}>${item.price} ×</span>

                                                                                                              {/* Nút giảm (-) */}
                                                                                                              <button
                                                                                                                        onClick={() => handleUpdateQuantity(item.meal_id, item.quantity - 1)}
                                                                                                                        style={{ width: '28px', height: '28px', border: '1px solid #cbd5e0', backgroundColor: '#edf2f7', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4a5568', fontSize: '1rem' }}
                                                                                                              >
                                                                                                                        -
                                                                                                              </button>

                                                                                                              {/* Ô nhập số lượng tùy ý (Đã khóa cứng nền trắng hiển thị siêu rõ) */}
                                                                                                              <input
                                                                                                                        type="number"
                                                                                                                        min="1"
                                                                                                                        value={item.quantity}
                                                                                                                        onChange={(e) => handleUpdateQuantity(item.meal_id, e.target.value)}
                                                                                                                        style={{
                                                                                                                                  width: '45px',
                                                                                                                                  height: '28px', // Đồng bộ chiều cao chuẩn 28px bằng hai nút bên cạnh
                                                                                                                                  textAlign: 'center',
                                                                                                                                  border: '1px solid #cbd5e0',
                                                                                                                                  borderRadius: '4px',
                                                                                                                                  fontWeight: 'bold',
                                                                                                                                  backgroundColor: '#ffffff', // 🔥 THẦN CHÚ 1: Ép nền trắng, chặn đứng Dark Mode tự động làm tối
                                                                                                                                  color: '#2d3748',           // 🔥 THẦN CHÚ 2: Màu chữ xám đậm hiển thị rõ mồn một
                                                                                                                                  fontSize: '0.95rem',
                                                                                                                                  boxSizing: 'border-box',
                                                                                                                                  outline: 'none'
                                                                                                                        }}
                                                                                                              />

                                                                                                              {/* Nút tăng (+) */}
                                                                                                              <button
                                                                                                                        onClick={() => handleUpdateQuantity(item.meal_id, item.quantity + 1)}
                                                                                                                        style={{ width: '28px', height: '28px', border: '1px solid #cbd5e0', backgroundColor: '#edf2f7', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4a5568', fontSize: '1rem' }}
                                                                                                              >
                                                                                                                        +
                                                                                                              </button>
                                                                                                    </div>

                                                                                          </div>
                                                                                </div>

                                                                                <button onClick={() => removeFromCart(item.meal_id)} style={{ border: 'none', backgroundColor: 'transparent', color: '#ff4d4d', cursor: 'pointer', fontSize: '1.4rem', padding: '5px' }}>
                                                                                          🗑️
                                                                                </button>
                                                                      </div>
                                                            ))}

                                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', paddingTop: '15px', borderTop: '2px dashed #eee' }}>
                                                                      <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#333' }}>Tổng số tiền cần thanh toán ({selectedCartItems.length} món):</span>
                                                                      <span style={{ fontSize: '1.6rem', fontWeight: '800', color: '#00cc66' }}>${totalCartPrice}</span>
                                                            </div>
                                                  </div>

                                                  {/* PHƯƠNG THỨC THANH TOÁN */}
                                                  <div style={{ backgroundColor: '#fff', borderRadius: '16px', padding: '25px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
                                                            <h3 style={{ margin: '0 0 20px 0', color: '#222', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>💳 Chọn phương thức thanh toán</h3>
                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                                                      <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '15px', border: '1px solid #ccc', borderRadius: '10px', cursor: 'pointer', backgroundColor: paymentMethod === 'COD' ? '#e6f7ed' : '#fff', borderColor: paymentMethod === 'COD' ? '#00cc66' : '#ccc', fontWeight: paymentMethod === 'COD' ? 'bold' : 'normal' }}>
                                                                                <input type="radio" name="pay_method" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} style={{ width: '18px', height: '18px' }} />
                                                                                <div><div style={{ color: '#222' }}>💵 Thanh toán khi nhận hàng (COD)</div></div>
                                                                      </label>
                                                                      <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '15px', border: '1px solid #ccc', borderRadius: '10px', cursor: 'pointer', backgroundColor: paymentMethod === 'Stripe' ? '#e6f7ed' : '#fff', borderColor: paymentMethod === 'Stripe' ? '#00cc66' : '#ccc', fontWeight: paymentMethod === 'Stripe' ? 'bold' : 'normal' }}>
                                                                                <input type="radio" name="pay_method" checked={paymentMethod === 'Stripe'} onChange={() => setPaymentMethod('Stripe')} style={{ width: '18px', height: '18px' }} />
                                                                                <div><div style={{ color: '#222' }}>💳 Thẻ tín dụng quốc tế qua cổng bảo mật Stripe</div></div>
                                                                      </label>
                                                            </div>
                                                  </div>

                                                  {/* NÚT SUBMIT */}
                                                  <div>
                                                            {orderMessage && (
                                                                      <div style={{ padding: '15px', borderRadius: '10px', fontSize: '1rem', textAlign: 'center', marginBottom: '15px', backgroundColor: orderMessage.includes('❌') || orderMessage.includes('⚠️') ? '#ffe6e6' : '#e6f7ed', color: orderMessage.includes('❌') || orderMessage.includes('⚠️') ? '#cc0000' : '#00cc66', fontWeight: 'bold' }}>
                                                                                {orderMessage}
                                                                      </div>
                                                            )}
                                                            <button onClick={handleCheckout} disabled={orderLoading} style={{ width: '100%', padding: '16px', backgroundColor: '#00cc66', color: '#fff', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.2rem', boxShadow: '0 6px 20px rgba(0, 204, 102, 0.35)' }}>
                                                                      {orderLoading ? '⏳ Đang kết nối máy chủ dữ liệu...' : `🔔 Xác nhận Đặt Hàng & Thanh Toán ($${totalCartPrice})`}
                                                            </button>
                                                  </div>

                                        </div>
                              )}
                    </div>
          );
};

export default CartPage;