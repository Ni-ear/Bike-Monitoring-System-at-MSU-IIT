import React, { useState } from 'react';
import axios from 'axios';
import {
  Shield,
  Lock,
  User,
  ArrowRight,
  KeyRound
} from 'lucide-react';

const Auth = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    role: 'User',
    serialCode: ''
  });

  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const endpoint = isLogin
        ? '/api/auth/login'
        : '/api/auth/register';

      const res = await axios.post(
        `http://localhost:5001${endpoint}`,
        formData
      );

      if (isLogin) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('role', res.data.role);
        onLoginSuccess(res.data.role);
      } else {
        alert('Registration successful! Please login.');
        setIsLogin(true);
        setFormData({
          username: '',
          password: '',
          role: 'User',
          serialCode: ''
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Authentication failed'
      );
    }
  };

  return (
    <div style={styles.authPage}>
      <div style={styles.authContainer}>
        
        {/* LEFT SIDE: Updated to official MSU-IIT Deep Maroon Palette */}
        <div style={styles.leftSide}>
          <div>
            <div style={styles.brandSection}>
              <Shield size={40} color="#ffffff" />
              <h2 style={styles.brandName}>IIT-Link</h2>
            </div>

            <div>
              <h1 style={styles.heroTitle}>
                Campus Bike <br />
                Security Portal
              </h1>
              <p style={styles.heroSubtitle}>
                Integrated monitoring for student vehicle
                assets and campus-wide security administration.
              </p>
            </div>
          </div>

          <div style={styles.footerInfo}>
            <div>
              <span style={styles.infoLabel}>VERSION</span>
              <p style={styles.infoValue}>v3.0</p>
            </div>
            <div>
              <span style={styles.infoLabel}>SECURITY</span>
              <p style={styles.infoValue}>MSU-IIT AUTH</p>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE: Clean White Interactive Interface */}
        <div style={styles.rightSide}>
          <h2 style={styles.formTitle}>
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p style={styles.formSubtitle}>
            Please enter your security credentials below.
          </p>

          <form onSubmit={handleSubmit} style={styles.form}>
            {error && (
              <div style={styles.error}>
                {error}
              </div>
            )}

            {/* USERNAME */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Username</label>
              <div style={styles.inputWrapper}>
                <User size={18} style={styles.inputIcon} />
                <input
                  type="text"
                  style={styles.input}
                  placeholder="Student ID or Admin User"
                  value={formData.username}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      username: e.target.value
                    })
                  }
                  required
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Password</label>
              <div style={styles.inputWrapper}>
                <Lock size={18} style={styles.inputIcon} />
                <input
                  type="password"
                  style={styles.input}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      password: e.target.value
                    })
                  }
                  required
                />
              </div>
            </div>

            {/* REGISTER ONLY FIELDS */}
            {!isLogin && (
              <>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>System Role</label>
                  <select
                    style={styles.select}
                    value={formData.role}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        role: e.target.value,
                        serialCode: ''
                      })
                    }
                  >
                    <option value="User">Student / Biker</option>
                    <option value="Admin">Security Personnel</option>
                  </select>
                </div>

                {formData.role === 'Admin' && (
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Admin Serial Code</label>
                    <div style={styles.inputWrapper}>
                      <KeyRound size={18} style={styles.inputIcon} />
                      <input
                        type="password"
                        style={styles.input}
                        placeholder="••••••••"
                        value={formData.serialCode}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            serialCode: e.target.value
                          })
                        }
                        required
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ACTION SUBMIT BUTTON: Styled to match MSU-IIT Corporate Red */}
            <button type="submit" style={styles.submitBtn}>
              {isLogin ? 'Access System' : 'Register Account'}
              <ArrowRight size={18} />
            </button>
          </form>

          <p style={styles.toggleText}>
            {isLogin ? 'Need access?' : 'Already have an account?'}
            <span
              style={styles.toggleLink}
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
              }}
            >
              {isLogin ? ' Register' : ' Login'}
            </span>
          </p>
        </div>

      </div>
    </div>
  );
};

const styles = {
  authPage: {
    height: '100vh',
    width: '100vw',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#f1f5f9',
    overflow: 'hidden'
  },

  authContainer: {
    display: 'flex',
    width: '1000px',
    minHeight: '650px',
    background: '#ffffff',
    borderRadius: '30px',
    overflow: 'hidden',
    boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)'
  },

  // FIX: Altered from dark slate (#0f172a) to the official MSU-IIT Red profile
  leftSide: {
    flex: 1,
    background: '#7A1C1C',
    padding: '50px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    color: '#ffffff'
  },

  brandSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    marginBottom: '60px'
  },

  brandName: {
    fontSize: '1.8rem',
    fontWeight: '800',
    margin: 0
  },

  heroTitle: {
    fontSize: '2.5rem',
    fontWeight: '800',
    lineHeight: 1.1,
    marginBottom: '20px'
  },

  // FIX: Shifted subtitle color string to soft red for optimal contrast compliance
  heroSubtitle: {
    color: '#fca5a5',
    fontSize: '1rem',
    lineHeight: 1.7,
    maxWidth: '320px'
  },

  footerInfo: {
    display: 'flex',
    gap: '40px',
    paddingTop: '20px',
    borderTop: '1px solid rgba(255,255,255,0.2)'
  },

  infoLabel: {
    fontSize: '0.65rem',
    color: '#fca5a5',
    fontWeight: '800',
    letterSpacing: '1px'
  },

  infoValue: {
    fontSize: '0.9rem',
    fontWeight: '700',
    margin: '5px 0 0 0',
    color: '#f8fafc'
  },

  rightSide: {
    width: '460px',
    padding: '40px 45px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    background: '#ffffff'
  },

  formTitle: {
    fontSize: '2rem',
    fontWeight: '800',
    color: '#0f172a',
    margin: '0 0 10px 0'
  },

  formSubtitle: {
    color: '#64748b',
    marginBottom: '24px',
    fontSize: '0.95rem'
  },

  form: {
    width: '100%'
  },

  inputGroup: {
    marginBottom: '16px'
  },

  label: {
    display: 'block',
    fontSize: '0.85rem',
    fontWeight: '700',
    color: '#334155',
    marginBottom: '6px'
  },

  inputWrapper: {
    position: 'relative',
    width: '100%'
  },

  inputIcon: {
    position: 'absolute',
    left: '15px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#94a3b8'
  },

  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '13px 15px 13px 45px',
    borderRadius: '14px',
    border: '2px solid #cbd5e1',
    fontSize: '1rem',
    outline: 'none',
    background: '#ffffff',
    color: '#0f172a',
    fontWeight: '500',
    transition: '0.2s'
  },

  select: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '13px 15px',
    borderRadius: '14px',
    border: '2px solid #cbd5e1',
    fontSize: '1rem',
    outline: 'none',
    background: '#ffffff',
    color: '#0f172a',
    fontWeight: '500',
    transition: '0.2s',
    cursor: 'pointer'
  },

  // FIX: Button background map switched from indigo code (#6366f1) to MSU-IIT Crimson
  submitBtn: {
    width: '100%',
    padding: '14px',
    background: '#7A1C1C',
    color: '#ffffff',
    border: 'none',
    borderRadius: '14px',
    fontSize: '1rem',
    fontWeight: '700',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    marginTop: '10px',
    boxShadow: '0 4px 12px rgba(122,28,28,0.15)'
  },

  error: {
    padding: '12px',
    background: '#fee2e2',
    color: '#b91c1c',
    borderRadius: '10px',
    marginBottom: '15px',
    fontSize: '0.85rem',
    fontWeight: '600'
  },

  toggleText: {
    textAlign: 'center',
    marginTop: '20px',
    color: '#64748b',
    fontSize: '0.9rem'
  },

  // FIX: Updated toggle text highlight link color to institutional maroon
  toggleLink: {
    color: '#7A1C1C',
    fontWeight: '800',
    cursor: 'pointer'
  }
};

export default Auth;