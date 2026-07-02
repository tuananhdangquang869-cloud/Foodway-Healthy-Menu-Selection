import React, { useState } from 'react';

const LoginForm = ({ onLoginSuccess, onSwitchToSignup }) => {
          const [email, setEmail] = useState('');
          const [password, setPassword] = useState('');
          const [message, setMessage] = useState('');
          const [loading, setLoading] = useState(false);

          const handleLogin = async (e) => {
                    e.preventDefault();
                    if (!email || !password) return setMessage('⚠️ Please fill in all fields.');
                    setLoading(true);
                    try {
                              const response = await fetch('http://localhost:5001/api/auth/login', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ email, password }),
                              });
                              const data = await response.json();
                              if (response.ok) {
                                        onLoginSuccess(data.token, data.email);
                              } else {
                                        setMessage(`❌ ${data.error || 'Login failed.'}`);
                              }
                    } catch (err) { setMessage('❌ Server connection refused.'); }
                    finally { setLoading(false); }
          };

          return (
                    <div style={{ maxWidth: '400px', margin: '80px auto', padding: '35px', boxShadow: '0 4px 25px rgba(0,0,0,0.06)', borderRadius: '12px', backgroundColor: '#fff', fontFamily: 'system-ui' }}>
                              <div style={{ textAlign: 'center', marginBottom: '25px' }}><span style={{ fontSize: '3rem' }}>🥑</span>
                                        <h2 style={{ margin: '10px 0 5px', color: '#111' }}>Welcome Back</h2>
                                        <p style={{ margin: 0, color: '#666', fontSize: '0.85rem' }}>Sign in to view your health-curated menu</p>
                              </div>
                              <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
                                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
                                        {message && <div style={{ padding: '10px', borderRadius: '6px', fontSize: '0.85rem', textAlign: 'center', backgroundColor: '#ffe6e6', color: '#cc0000', fontWeight: 'bold' }}>{message}</div>}
                                        <button type="submit" disabled={loading} style={{ width: '100%', padding: '12px', backgroundColor: '#00cc66', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' }}>
                                                  {loading ? 'Verifying...' : 'Sign In'}
                                        </button>
                              </form>
                              <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.9rem', color: '#666' }}>Don't have an account? <span onClick={onSwitchToSignup} style={{ color: '#00cc66', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }}>Register here</span></div>
                    </div>
          );
};

export default LoginForm;