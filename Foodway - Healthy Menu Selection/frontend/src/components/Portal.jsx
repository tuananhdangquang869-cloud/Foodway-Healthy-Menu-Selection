import React, { useEffect, useState } from 'react';

const Portal = ({ userEmail, onLogout, addToCart, cartCount, navigateToCart }) => {
          const [mealsData, setMealsData] = useState(null);
          const [loading, setLoading] = useState(true);
          const [error, setError] = useState('');
          const [stripeLoading, setStripeLoading] = useState(false);

          // State Chỉnh sửa hồ sơ sức khỏe
          const [isEditing, setIsEditing] = useState(false);
          const [editDietType, setEditDietType] = useState('Balanced');
          const [editAllergies, setEditAllergies] = useState([]);
          const [updateMessage, setUpdateMessage] = useState('');

          const dietOptions = ['Balanced', 'Keto', 'Vegan', 'Gluten Free', 'Dairy Free'];
          const allergyOptions = ['Peanuts', 'Dairy', 'Gluten', 'Shellfish', 'Soy'];

          const fetchCuratedMeals = async () => {
                    setLoading(true);
                    try {
                              const token = localStorage.getItem('foodway_token');
                              const response = await fetch(`http://localhost:5001/api/meals/curated/${userEmail}`, {
                                        method: 'GET',
                                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
                              });
                              const data = await response.json();
                              if (response.ok) {
                                        setMealsData(data);
                                        setEditDietType(data.dietType);
                                        setEditAllergies(data.allergiesExcluded);
                              } else { setError(data.error || 'Không thể tải thực đơn.'); }
                    } catch (err) { setError('Lỗi kết nối tới server.'); }
                    finally { setLoading(false); }
          };

          useEffect(() => { if (userEmail) { fetchCuratedMeals(); } }, [userEmail]);

          // Nhấn thêm vào giỏ -> Điều hướng thẳng sang trang quản lý giỏ hàng độc lập
          const handleActionAddToCart = (meal) => {
                    addToCart(meal);
                    navigateToCart();
          };

          const handleSaveProfile = async (e) => {
                    e.preventDefault();
                    setUpdateMessage('🔄 Đang lưu thay đổi...');
                    try {
                              const token = localStorage.getItem('foodway_token');
                              const response = await fetch('http://localhost:5001/api/user/profile/update', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                                        body: JSON.stringify({ diet_type: editDietType, allergies: editAllergies })
                              });
                              if (response.ok) {
                                        setUpdateMessage('✅ Đã cập nhật hồ sơ sức khỏe thành công!');
                                        setTimeout(() => { setIsEditing(false); setUpdateMessage(''); fetchCuratedMeals(); }, 1200);
                              } else { setUpdateMessage(`❌ Thất bại`); }
                    } catch (err) { setUpdateMessage('❌ Lỗi kết nối.'); }
          };

          const handleUpgrade = async () => {
                    setStripeLoading(true);
                    try {
                              const response = await fetch('http://localhost:5001/api/payment/create-checkout-session', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ userId: userEmail, email: userEmail })
                              });
                              const resData = await response.json();
                              if (response.ok && resData.url) { window.location.href = resData.url; }
                    } catch (err) { alert('Lỗi kết nối.'); }
                    finally { setStripeLoading(false); }
          };

          // 🔥 BẢNG ÁNH XẠ ẢNH CHUẨN ĐẾT KHỚP TÊN VÀ MÔ TẢ 100% CỦA KHO 31 MÓN HEALTHY
          const getSmartImageUrl = (meal) => {
                    if (meal.image_url && meal.image_url.startsWith('http') && !meal.image_url.includes('loremflickr')) {
                              return meal.image_url;
                    }

                    const name = meal.name.toLowerCase().trim();

                    const foodDatabaseImages = {
                              // --- NHÓM KETO ---
                              'keto beef steak': 'https://images.unsplash.com/photo-1544025162-d76694265947?w=500&q=80',
                              'keto salmon avocado': 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=500&q=80',
                              'keto bacon egg cups': 'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?w=500&q=80',
                              'keto chicken alfredo': 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=500&q=80',
                              'keto pork chop': 'https://images.unsplash.com/photo-1432139555190-58524dae6a55?w=500&q=80',
                              'keto tuna salad': 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80',
                              'keto shrimp garlic': 'https://images.unsplash.com/photo-1551248429-40975aa4de74?w=500&q=80',
                              'keto turkey meatballs': 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=500&q=80',
                              'keto cobb salad': 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&q=80',
                              'keto butter chicken': 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=500&q=80',

                              // --- NHÓM VEGAN ---
                              'vegan tofu buddha bowl': 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500&q=80',
                              'vegan lentil dahl': 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&q=80',
                              'vegan quinoa salad': 'https://images.unsplash.com/photo-1505576633757-0ac1084af824?w=500&q=80',
                              'vegan mushroom risotto': 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=500&q=80',
                              'vegan chickpea curry': 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500&q=80',
                              'vegan avocado toast': 'https://images.unsplash.com/photo-1541532713592-79a0317b6b77?w=500&q=80',
                              'vegan chia pudding': 'https://images.unsplash.com/photo-1511690656952-34342bb7c2f2?w=500&q=80',
                              'vegan falafel wrap': 'https://images.unsplash.com/photo-1626700051175-6518c4793f4f?w=500&q=80',
                              'vegan sweet potato soup': 'https://lovingitvegan.com/wp-content/uploads/2018/06/Vegan-Sweet-Potato-Soup-9.jpg',
                              'vegan jackfruit taco': 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=500&q=80',

                              // --- NHÓM GLUTEN FREE ---
                              'gf brown rice pho chicken': 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=500&q=80',
                              'gf grilled salmon bowl': 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=500&q=80',
                              'gf corn tacos chicken': 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=500&q=80',
                              'gf baked potato loaded': 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500&q=80',
                              'gf rice noodle shrimp': 'https://images.unsplash.com/photo-1612966608997-3000dfefab3f?w=500&q=80',

                              // --- NHÓM DAIRY FREE ---
                              'df coconut chicken curry': 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=500&q=80',
                              'df almond milk smoothie': 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=500&q=80',
                              'df grilled pork chop': 'https://images.unsplash.com/photo-1432139555190-58524dae6a55?w=500&q=80',

                              // --- NHÓM BALANCED ---
                              'balanced chicken rice': 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=500&q=80',
                              'balanced beef pasta': 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=500&q=80',
                              'balanced honey mustard salmon': 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=500&q=80'
                    };

                    if (foodDatabaseImages[name]) {
                              return foodDatabaseImages[name];
                    }

                    // Fallback thông minh dự phòng
                    if (name.includes('pasta') || name.includes('alfredo')) return 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=500&q=80';
                    if (name.includes('salmon')) return 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=500&q=80';
                    if (name.includes('salad')) return 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&q=80';
                    return 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80';
          };

          if (loading && !mealsData) return <div style={{ textAlign: 'center', marginTop: '100px', fontSize: '1.5rem', fontFamily: 'system-ui', color: '#fff' }}>⏳ Đang tính toán thực đơn tối ưu cho sức khỏe của bạn...</div>;

          return (
                    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '30px 20px', fontFamily: 'system-ui, sans-serif' }}>

                              {/* HEADER BAR */}
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #2d323f', paddingBottom: '25px', marginBottom: '35px' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'flex-start' }}>
                                                  <h1 style={{ margin: 0, color: '#fff', fontSize: '2.6rem', lineHeight: '1.1', fontWeight: '800' }}>
                                                            🥑 Foodway Portal
                                                  </h1>
                                                  <p style={{ margin: 0, color: '#a0aec0', fontSize: '1.05rem', lineHeight: '1' }}>
                                                            Xin chào, <strong style={{ color: '#00cc66' }}>{userEmail}</strong>
                                                  </p>
                                        </div>

                                        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                                  {/* Chỉ hiển thị nút Giỏ hàng trên Header nếu user đã là VIP */}
                                                  {mealsData?.isPremiumUser && (
                                                            <button onClick={navigateToCart} style={{ padding: '12px 24px', backgroundColor: '#00cc66', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: '0 4px 12px rgba(0,204,102,0.3)' }}>
                                                                      🛒 Giỏ Hàng của tôi <span style={{ backgroundColor: '#fff', color: '#00cc66', borderRadius: '50%', padding: '2px 8px', fontSize: '0.85rem' }}>{cartCount}</span>
                                                            </button>
                                                  )}
                                                  <button onClick={onLogout} style={{ padding: '12px 20px', backgroundColor: '#ff4d4d', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                                                            Đăng xuất 👋
                                                  </button>
                                        </div>
                              </div>

                              {/* HỒ SƠ SỨC KHỎE TÓM TẮT */}
                              <div style={{ backgroundColor: '#ffffff', padding: '20px', borderRadius: '8px', marginBottom: '30px', display: 'flex', gap: '30px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', border: '1px solid #e1e1e1' }}>
                                        <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap', flexGrow: 1 }}>
                                                  <div>
                                                            <span style={{ color: '#888', fontSize: '0.85rem', fontWeight: 'bold' }}>CHẾ ĐỘ DINH DƯỠNG</span>
                                                            <h3 style={{ margin: '5px 0 0 0', color: '#333' }}>🎯 Gói {mealsData?.dietType}</h3>
                                                  </div>
                                                  <div>
                                                            <span style={{ color: '#888', fontSize: '0.85rem', fontWeight: 'bold' }}>CHẤT DỊ ỨNG ĐÃ KHỬ</span>
                                                            <div style={{ display: 'flex', gap: '8px', marginTop: '5px', flexWrap: 'wrap' }}>
                                                                      {mealsData?.allergiesExcluded.length === 0 ? <span style={{ color: '#00cc66', fontWeight: 'bold' }}>Không có dị ứng</span> : mealsData?.allergiesExcluded.map((allergen, idx) => (
                                                                                <span key={idx} style={{ backgroundColor: '#ffe6e6', color: '#cc0000', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold' }}>🚫 Không {allergen}</span>
                                                                      ))}
                                                            </div>
                                                  </div>
                                                  <div>
                                                            <span style={{ color: '#888', fontSize: '0.85rem', fontWeight: 'bold' }}>HẠNG THÀNH VIÊN</span>
                                                            <div style={{ marginTop: '5px' }}>
                                                                      {mealsData?.isPremiumUser ? <span style={{ background: 'linear-gradient(45deg, #FFD700, #FFA500)', color: '#fff', padding: '5px 12px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold' }}>⭐ VIP PREMIUM</span> : <span style={{ backgroundColor: '#ddd', color: '#666', padding: '5px 12px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold' }}>Standard</span>}
                                                            </div>
                                                  </div>
                                        </div>
                                        <button onClick={() => setIsEditing(!isEditing)} style={{ padding: '10px 18px', backgroundColor: isEditing ? '#666' : '#0073e6', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9rem' }}>{isEditing ? '✖️ Hủy bỏ' : '⚙️ Chỉnh sửa hồ sơ'}</button>
                              </div>

                              {/* FORM SỬA HỒ SƠ */}
                              {isEditing && (
                                        <form onSubmit={handleSaveProfile} style={{ backgroundColor: '#fff', border: '2px solid #0073e6', padding: '25px', borderRadius: '12px', marginBottom: '30px' }}>
                                                  <h3 style={{ margin: '0 0 20px 0', color: '#0073e6' }}>📝 Cập Nhật Hồ Sơ Sức Khỏe</h3>
                                                  <div style={{ marginBottom: '20px' }}>
                                                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', color: '#333' }}>1. Chọn chế độ ăn:</label>
                                                            <select value={editDietType} onChange={(e) => setEditDietType(e.target.value)} style={{ padding: '10px', borderRadius: '6px', width: '100%', maxWidth: '300px', border: '1px solid #ccc' }}>
                                                                      {dietOptions.map((opt, i) => <option key={i} value={opt}>{opt}</option>)}
                                                            </select>
                                                  </div>
                                                  <div style={{ marginBottom: '25px' }}>
                                                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', color: '#333' }}>2. Các tác nhân dị ứng:</label>
                                                            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                                                                      {allergyOptions.map((allergen, idx) => (
                                                                                <label key={idx} style={{ padding: '10px 15px', border: '1px solid #ccc', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: editAllergies.includes(allergen) ? '#ffe6e6' : '#fff', color: editAllergies.includes(allergen) ? '#cc0000' : '#333' }}>
                                                                                          <input type="checkbox" checked={editAllergies.includes(allergen)} onChange={() => { if (editAllergies.includes(allergen)) { setEditAllergies(editAllergies.filter(item => item !== allergen)); } else { setEditAllergies([...editAllergies, allergen]); } }} />
                                                                                          Không {allergen}
                                                                                </label>
                                                                      ))}
                                                            </div>
                                                  </div>
                                                  {updateMessage && <div style={{ padding: '12px', borderRadius: '6px', marginBottom: '15px', fontWeight: 'bold', textAlign: 'center', backgroundColor: '#e6f7ed', color: '#00cc66' }}>{updateMessage}</div>}
                                                  <button type="submit" style={{ padding: '12px 24px', backgroundColor: '#00cc66', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>💾 Lưu Thay Đổi</button>
                                        </form>
                              )}

                              {/* 🔐 KIỂM TRA BẢO MẬT: NẾU CHƯA LÊN VIP KHÓA CỨNG TOÀN BỘ PHẦN THỰC ĐƠN BÊN DƯỚI */}
                              {!mealsData?.isPremiumUser ? (
                                        <div style={{
                                                  maxWidth: '650px',
                                                  margin: '40px auto',
                                                  padding: '50px 30px',
                                                  border: '2px dashed #ff9900',
                                                  borderRadius: '16px',
                                                  backgroundColor: '#fff9e6',
                                                  display: 'flex',
                                                  flexDirection: 'column',
                                                  alignItems: 'center',
                                                  justifyContent: 'center',
                                                  boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
                                                  boxSizing: 'border-box'
                                        }}>
                                                  <div style={{ fontSize: '5rem', lineHeight: '1', marginBottom: '15px', display: 'block' }}>
                                                            🔒
                                                  </div>

                                                  <h2 style={{
                                                            color: '#333',
                                                            margin: '10px 0 20px 0',
                                                            fontSize: '1.8rem',
                                                            fontWeight: '800',
                                                            textAlign: 'center',
                                                            lineHeight: '1.4'
                                                  }}>
                                                            Tính Năng Này Chỉ Dành Cho Thành Viên<br />VIP Premium!
                                                  </h2>

                                                  <p style={{
                                                            color: '#665233',
                                                            margin: '0 0 30px 0',
                                                            fontSize: '1.05rem',
                                                            lineHeight: '1.6',
                                                            padding: '0 20px',
                                                            textAlign: 'center'
                                                  }}>
                                                            Hệ thống gợi ý thực đơn sạch e-commerce tự động ẩn đối với tài khoản Standard. Vui lòng kích hoạt gói VIP để mở khóa xem 100+ món ăn kiêng và trải nghiệm tính năng thanh toán.
                                                  </p>

                                                  <button
                                                            onClick={handleUpgrade}
                                                            disabled={stripeLoading}
                                                            style={{
                                                                      width: '100%',
                                                                      maxWidth: '450px',
                                                                      padding: '16px 36px',
                                                                      background: 'linear-gradient(45deg, #ff9900, #ff6600)',
                                                                      color: '#fff',
                                                                      border: 'none',
                                                                      borderRadius: '10px',
                                                                      cursor: 'pointer',
                                                                      fontSize: '1.2rem',
                                                                      fontWeight: 'bold',
                                                                      boxShadow: '0 6px 20px rgba(255, 153, 0, 0.4)',
                                                                      transition: 'transform 0.2s'
                                                            }}
                                                            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
                                                            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                                  >
                                                            {stripeLoading ? '🔄 Đang chuyển hướng Stripe...' : 'Mở Khóa Thực Đơn VIP Premium ($9.99/tháng) 🚀'}
                                                  </button>
                                        </div>
                              ) : (
                                        /* KHỐI THỰC ĐƠN HIỆN RA TRỌN VẸN - CHỈ KHI ĐÃ ĐĂNG KÝ VIP THÀNH CÔNG */
                                        <div style={{ width: '100%' }}>
                                                  <h2 style={{ marginBottom: '20px', color: '#fff', fontSize: '1.5rem', fontWeight: '700' }}>
                                                            📋 Thực đơn gợi ý riêng cho bạn ({mealsData?.totalMealsFound || 0} món)
                                                  </h2>

                                                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
                                                            {mealsData?.meals?.map((meal) => (
                                                                      <div key={meal.meal_id} style={{ border: '1px solid #eee', borderRadius: '12px', overflow: 'hidden', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 4px 10px rgba(0,0,0,0.02)' }}>
                                                                                <div style={{ height: '150px', backgroundColor: '#f8f9fa', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderBottom: '1px solid #eee' }}>
                                                                                          <img src={getSmartImageUrl(meal)} alt={meal.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                                                                                </div>
                                                                                <div style={{ padding: '15px', flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                                                                          <div>
                                                                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                                                                                              <h4 style={{ margin: 0, color: '#222', fontSize: '1.05rem' }}>{meal.name}</h4>
                                                                                                              <span style={{ color: '#00cc66', fontWeight: 'bold' }}>${meal.price}</span>
                                                                                                    </div>
                                                                                                    <p style={{ margin: '0 0 12px 0', color: '#666', fontSize: '0.85rem', lineHeight: '1.4', height: '38px', overflow: 'hidden' }}>{meal.description}</p>
                                                                                          </div>
                                                                                          <div>
                                                                                                    <div style={{ display: 'flex', justifyContent: 'space-around', backgroundColor: '#f8f9fa', padding: '6px', borderRadius: '4px', fontSize: '0.75rem', color: '#555', marginBottom: '12px' }}>
                                                                                                              <div>🔥 {meal.calories} kcal</div>
                                                                                                              <div>💪 P: {meal.protein_g}g</div>
                                                                                                    </div>
                                                                                                    <button onClick={() => handleActionAddToCart(meal)} style={{ width: '100%', padding: '10px', backgroundColor: '#00cc66', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem' }}>
                                                                                                              🛒 Thêm vào giỏ
                                                                                                    </button>
                                                                                          </div>
                                                                                </div>
                                                                      </div>
                                                            ))}
                                                  </div>
                                        </div>
                              )}
                    </div>
          );
};

export default Portal;