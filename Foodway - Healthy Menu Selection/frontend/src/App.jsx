import React, { useState, useEffect } from 'react';
import OnboardingForm from './components/OnboardingForm';
import Success from './components/Success';
import Portal from './components/Portal';
import CartPage from './components/CartPage';
import LoginForm from './components/LoginForm';

function App() {
  const [view, setView] = useState('login');
  const [activeEmail, setActiveEmail] = useState('');

  // 🔥 THẦN CHÚ 1: Khởi tạo giỏ hàng lấy trực tiếp từ bộ nhớ sao lưu LocalStorage (nếu có)
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('foodway_cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  // Tự động kiểm tra phiên đăng nhập khi mở App
  useEffect(() => {
    const savedToken = localStorage.getItem('foodway_token');
    const savedEmail = localStorage.getItem('foodway_email');
    if (savedToken && savedEmail) {
      setActiveEmail(savedEmail);
      setView('portal');
    }
  }, []);

  // 🔥 THẦN CHÚ 2: Tự động chạy ngầm sao lưu giỏ hàng vào máy mỗi khi giỏ hàng thay đổi số lượng/món ăn
  useEffect(() => {
    localStorage.setItem('foodway_cart', JSON.stringify(cart));
  }, [cart]);

  const handleLoginSuccess = (token, email) => {
    localStorage.setItem('foodway_token', token);
    localStorage.setItem('foodway_email', email);
    setActiveEmail(email);
    setView('portal');
  };

  const handleLogout = () => {
    localStorage.removeItem('foodway_token');
    localStorage.removeItem('foodway_email');
    localStorage.removeItem('foodway_cart'); // Xóa sạch sao lưu giỏ hàng khi đăng xuất công cộng
    setActiveEmail('');
    setCart([]);
    setView('login');
  };

  // Hàm thêm món ăn toàn cục bảo toàn dữ liệu
  const addToCart = (meal) => {
    const existingItem = cart.find(item => item.meal_id === meal.meal_id);
    if (existingItem) {
      setCart(cart.map(item => item.meal_id === meal.meal_id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { meal_id: meal.meal_id, name: meal.name, price: Number(meal.price), quantity: 1 }]);
    }
  };

  if (window.location.pathname === '/success') return <Success />;

  if (view === 'portal' && activeEmail) {
    return (
      <Portal
        userEmail={activeEmail}
        onLogout={handleLogout}
        addToCart={addToCart}
        cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
        navigateToCart={() => setView('cart')}
      />
    );
  }

  if (view === 'cart' && activeEmail) {
    return (
      <CartPage
        userEmail={activeEmail}
        cart={cart}
        setCart={setCart}
        navigateBack={() => setView('portal')}
      />
    );
  }

  if (view === 'login') {
    return <LoginForm onLoginSuccess={handleLoginSuccess} onSwitchToSignup={() => setView('signup')} />;
  }

  return (
    <div>
      <div style={{ textAlign: 'center', backgroundColor: '#2d323f', color: '#fff', padding: '12px', fontSize: '0.9rem', fontFamily: 'system-ui' }}>
        Already have an account?{' '}
        <span onClick={() => setView('login')} style={{ color: '#00cc66', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }}>
          Sign In here
        </span>
      </div>
      <OnboardingForm onSignupSuccess={() => setView('login')} />
    </div>
  );
}

export default App;