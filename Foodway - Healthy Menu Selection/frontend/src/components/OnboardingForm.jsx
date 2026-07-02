import React, { useState } from 'react';

const OnboardingForm = ({ onSignupSuccess }) => {
          const [step, setStep] = useState(1);
          const [fullName, setFullName] = useState('');
          const [email, setEmail] = useState('');
          const [password, setPassword] = useState('');
          const [dietType, setDietType] = useState('Balanced');
          const [allergies, setAllergies] = useState([]);
          const [message, setMessage] = useState('');

          const handleAllergyToggle = (allergen) => {
                    if (allergies.includes(allergen)) setAllergies(allergies.filter(a => a !== allergen));
                    else setAllergies([...allergies, allergen]);
          };

          const handleRegister = async () => {
                    setMessage('🔄 Creating account in Neon Cloud...');
                    try {
                              const response = await fetch('http://localhost:5001/api/auth/signup', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ full_name: fullName, email, password, diet_type: dietType, allergies })
                              });
                              const data = await response.json();
                              if (response.ok) {
                                        setMessage('✅ Account created! Redirecting to login...');
                                        setTimeout(() => onSignupSuccess(), 1500);
                              } else { setMessage(`❌ ${data.error}`); }
                    } catch (err) { setMessage('❌ Connection error.'); }
          };

          return (
                    <div style={{ width: '100%', minHeight: '80vh', display: 'flex', alignItems: 'center' }}>
                              <style>{`
        .fd-input::placeholder { color: #94a3b8 !important; }
        .fd-input:focus { border-color: #00cc66 !important; box-shadow: 0 0 0 3px rgba(0,204,102,0.15) !important; }
      `}</style>

                              {step === 1 && (
                                        <div style={{ maxWidth: '420px', margin: '0 auto', padding: '40px 30px', backgroundColor: '#1e222b', borderRadius: '16px', border: '1px solid #2d323f', color: '#fff', boxShadow: '0 10px 30px rgba(0,0,0,0.3)', fontFamily: 'system-ui' }}>
                                                  <div style={{ textAlign: 'center', marginBottom: '25px' }}>
                                                            <h2 style={{ margin: 0, color: '#00cc66', fontWeight: '800' }}>🥑 Foodway Portal</h2>
                                                            <div style={{ color: '#a0aec0', fontSize: '0.8rem', fontWeight: 'bold', marginTop: '5px' }}>STEP 1 OF 3</div>
                                                            <h3 style={{ margin: '5px 0 0', color: '#edf2f7' }}>Create your account</h3>
                                                  </div>
                                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                                            <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Full Name" className="fd-input" style={{ width: '100%', padding: '14px', borderRadius: '8px', border: '1px solid #3f4454', backgroundColor: '#2d323f', color: '#fff', outline: 'none', boxSizing: 'border-box' }} />
                                                            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email Address" className="fd-input" style={{ width: '100%', padding: '14px', borderRadius: '8px', border: '1px solid #3f4454', backgroundColor: '#2d323f', color: '#fff', outline: 'none', boxSizing: 'border-box' }} />
                                                            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" className="fd-input" style={{ width: '100%', padding: '14px', borderRadius: '8px', border: '1px solid #3f4454', backgroundColor: '#2d323f', color: '#fff', outline: 'none', boxSizing: 'border-box' }} />
                                                            <button onClick={() => { if (fullName && email && password) setStep(2); }} style={{ width: '100%', padding: '14px', backgroundColor: '#00cc66', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 15px rgba(0,204,102,0.35)' }}>Next: Dietary Goals ➔</button>
                                                  </div>
                                        </div>
                              )}

                              {step === 2 && (
                                        <div style={{ maxWidth: '450px', margin: '0 auto', padding: '30px', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', fontFamily: 'system-ui' }}>
                                                  <h3 style={{ color: '#333', margin: '0 0 5px 0' }}>🎯 Step 2: Select Diet Type</h3>
                                                  <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '20px' }}>This filters your core 3NF menu logic.</p>
                                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                                                            {['Balanced', 'Keto', 'Vegan', 'Gluten Free', 'Dairy Free'].map((opt) => (
                                                                      <label key={opt} style={{ padding: '12px', border: '1px solid #ccc', borderRadius: '6px', display: 'flex', gap: '10px', cursor: 'pointer', backgroundColor: dietType === opt ? '#e6f7ed' : '#fff', fontWeight: dietType === opt ? 'bold' : 'normal' }}>
                                                                                <input type="radio" checked={dietType === opt} onChange={() => setDietType(opt)} /> {opt}
                                                                      </label>
                                                            ))}
                                                  </div>
                                                  <button onClick={() => setStep(3)} style={{ width: '100%', padding: '12px', backgroundColor: '#00cc66', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Next: Allergies Filter ➔</button>
                                        </div>
                              )}

                              {step === 3 && (
                                        <div style={{ maxWidth: '480px', margin: '0 auto', padding: '30px', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', fontFamily: 'system-ui' }}>
                                                  <h3 style={{ color: '#333', margin: '0 0 5px 0' }}>🚫 Step 3: Food Allergies Exclusion</h3>
                                                  <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '20px' }}>Meals with these allergens will be mathematically removed via Subquery.</p>
                                                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '25px' }}>
                                                            {['Peanuts', 'Dairy', 'Gluten', 'Shellfish', 'Soy'].map((allergen) => (
                                                                      <button key={allergen} type="button" onClick={() => handleAllergyToggle(allergen)} style={{ padding: '10px 15px', borderRadius: '20px', border: '1px solid #ccc', cursor: 'pointer', backgroundColor: allergies.includes(allergen) ? '#ffe6e6' : '#fff', color: allergies.includes(allergen) ? '#cc0000' : '#333', fontWeight: allergies.includes(allergen) ? 'bold' : 'normal' }}>
                                                                                {allergies.includes(allergen) ? `🚫 No ${allergen}` : allergen}
                                                                      </button>
                                                            ))}
                                                  </div>
                                                  {message && <div style={{ padding: '12px', borderRadius: '6px', backgroundColor: '#f1f1f1', textAlign: 'center', fontWeight: 'bold', fontSize: '0.9rem', marginBottom: '15px' }}>{message}</div>}
                                                  <div style={{ display: 'flex', gap: '10px' }}>
                                                            <button onClick={() => setStep(2)} style={{ flex: 1, padding: '12px', backgroundColor: '#666', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Back</button>
                                                            <button onClick={handleRegister} style={{ flex: 2, padding: '12px', backgroundColor: '#00cc66', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Complete Registration 🎉</button>
                                                  </div>
                                        </div>
                              )}
                    </div>
          );
};

export default OnboardingForm;