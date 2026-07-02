import React, { useEffect, useState } from 'react';

const Success = () => {
          // Quản lý trạng thái rõ ràng: 'verifying' (đang check), 'success' (thành công), 'error' (lỗi)
          const [status, setStatus] = useState('verifying');
          const [message, setMessage] = useState('');

          useEffect(() => {
                    const verifyPayment = async () => {
                              const params = new URLSearchParams(window.location.search);
                              const sessionId = params.get('session_id');

                              if (!sessionId) {
                                        setMessage('❌ Không tìm thấy thông tin mã hóa đơn (session_id).');
                                        setStatus('error');
                                        return;
                              }

                              try {
                                        const response = await fetch(`http://localhost:5001/api/payment/verify-session?session_id=${sessionId}`);
                                        const data = await response.json();

                                        if (data.success) {
                                                  setStatus('success');
                                                  setMessage('✅ Đặt hàng và thanh toán thành công! Nhà bếp đang làm món.');

                                                  // 🔥 THẦN CHÚ KHÔI PHỤC: Bốc tách giữ lại món CHƯA thanh toán
                                                  const pendingRemovals = localStorage.getItem('foodway_cart_pending_items');
                                                  const currentCart = localStorage.getItem('foodway_cart');

                                                  if (pendingRemovals && currentCart) {
                                                            const idsToRemove = JSON.parse(pendingRemovals); // Món bác ĐÃ TÍCH CHỌN mua
                                                            const cartItems = JSON.parse(currentCart); // Toàn bộ giỏ hàng ban đầu

                                                            // THUẬT TOÁN LỌC: Chỉ giữ lại những món KHÔNG nằm trong danh sách đã trả tiền
                                                            const updatedCart = cartItems.filter(item => !idsToRemove.includes(item.meal_id));

                                                            // Ghi đè lại giỏ hàng mới xuống máy tính (Giờ đây các món bỏ tích vẫn sẽ nằm im ở đây)
                                                            localStorage.setItem('foodway_cart', JSON.stringify(updatedCart));
                                                  }

                                                  // Xóa tệp nhớ tạm sau khi đã xử lý lọc xong
                                                  localStorage.removeItem('foodway_cart_pending_items');

                                        } else {
                                                  setStatus('error');
                                                  setMessage('❌ Cổng Stripe xác nhận giao dịch này chưa được hoàn tất thanh toán.');
                                        }
                              } catch (err) {
                                        setStatus('error');
                                        setMessage('❌ Lỗi kết nối tới máy chủ Backend (Hãy chắc chắn bạn đã chạy npm run dev ở backend port 5001).');
                              }
                    };

                    verifyPayment();
          }, []);

          // Toàn bộ CSS giao diện phân tách layout sạch sẽ
          const styles = {
                    container: {
                              width: '100vw',
                              height: '100vh',
                              backgroundColor: '#11141a',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontFamily: 'system-ui, -apple-system, sans-serif',
                              margin: 0,
                              padding: 0,
                              position: 'fixed',
                              top: 0,
                              left: 0,
                              zIndex: 9999,
                              boxSizing: 'border-box'
                    },
                    card: {
                              width: '90%',
                              maxWidth: '460px',
                              backgroundColor: '#ffffff',
                              padding: '45px 35px',
                              borderRadius: '24px',
                              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)',
                              textAlign: 'center',
                              border: '1px solid #2d323f',
                              boxSizing: 'border-box',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center'
                    },
                    iconSection: {
                              fontSize: '4.5rem',
                              margin: '0 0 15px 0',
                              display: 'inline-block',
                              lineHeight: '1'
                    },
                    headingSuccess: {
                              color: '#00cc66',
                              fontSize: '1.75rem',
                              fontWeight: '800',
                              margin: '10px 0 15px 0',
                              lineHeight: '1.3'
                    },
                    headingError: {
                              color: '#ff4d4d',
                              fontSize: '1.75rem',
                              fontWeight: '800',
                              margin: '10px 0 15px 0',
                              lineHeight: '1.3'
                    },
                    text: {
                              color: '#4a5568',
                              fontSize: '1rem',
                              lineHeight: '1.6',
                              marginBottom: '25px',
                              padding: '0 10px'
                    },
                    button: {
                              width: '100%',
                              padding: '15px 24px',
                              backgroundColor: '#00cc66',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '12px',
                              cursor: 'pointer',
                              fontSize: '1.05rem',
                              fontWeight: 'bold',
                              boxShadow: '0 6px 18px rgba(0, 204, 102, 0.3)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              boxSizing: 'border-box'
                    },
                    buttonError: {
                              width: '100%',
                              padding: '15px 24px',
                              backgroundColor: '#4a5568',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '12px',
                              cursor: 'pointer',
                              fontSize: '1.05rem',
                              fontWeight: 'bold',
                              boxSizing: 'border-box'
                    },
                    spinner: {
                              width: '45px',
                              height: '45px',
                              border: '4px solid #edf2f7',
                              borderTop: '4px solid #00cc66',
                              borderRadius: '50%',
                              marginBottom: '20px'
                    }
          };

          useEffect(() => {
                    if (typeof document !== 'undefined') {
                              const styleId = 'foodway-success-keyframes';
                              if (!document.getElementById(styleId)) {
                                        const styleSheet = document.createElement("style");
                                        styleSheet.id = styleId;
                                        styleSheet.innerText = `@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`;
                                        document.head.appendChild(styleSheet);
                              }
                    }
          }, []);

          return (
                    <div style={styles.container}>
                              <div style={styles.card}>
                                        {status === 'verifying' && (
                                                  <>
                                                            <div style={{ ...styles.spinner, animation: 'spin 1s linear infinite' }}></div>
                                                            <h2 style={{ ...styles.headingSuccess, color: '#2d3748' }}>Đang Xác Thực...</h2>
                                                            <p style={styles.text}>Hệ thống đang kiểm tra trạng thái hóa đơn từ Stripe. Vui lòng giữ kết nối mạng.</p>
                                                  </>
                                        )}

                                        {status === 'success' && (
                                                  <>
                                                            <div style={styles.iconSection}>🥳</div>
                                                            <h2 style={styles.headingSuccess}>Thanh Toán Thành Công!</h2>
                                                            <p style={styles.text}>{message}</p>
                                                            <button onClick={() => window.location.href = '/'} style={styles.button}>
                                                                      Quay Lại Thực Đơn Chính 🥑
                                                            </button>
                                                  </>
                                        )}

                                        {status === 'error' && (
                                                  <>
                                                            <div style={styles.iconSection}>⚠️</div>
                                                            <h2 style={styles.headingError}>Xác Thực Thất Bại</h2>
                                                            <p style={styles.text}>{message}</p>
                                                            <button onClick={() => window.location.href = '/'} style={styles.buttonError}>
                                                                      Quay Về Sửa Lại Giỏ Hàng 🛒
                                                            </button>
                                                  </>
                                        )}
                              </div>
                    </div>
          );
};

export default Success;