import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaUserMd, FaLock, FaSignInAlt } from 'react-icons/fa';
import '../styles/global.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const success = login(email, password);
    if (success) {
      navigate('/dashboard');
    } else {
      setError('Credenciales inválidas');
    }
  };

  return (
    <div className="login-container">
      <div className="login-background">
        <img
          src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800"
          alt="Médico"
          className="login-bg-image"
        />
      </div>
      <div className="login-card">
        <div className="login-logo">
          <FaUserMd size={40} color="#2c7da0" />
          <h1>MediHana</h1>
        </div>
        <p className="login-subtitle">Sistema de Gestión Clínica</p>
        {error && <div className="login-error">{error}</div>}
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Correo electrónico</label>
            <div className="input-icon-wrapper">
              <FaUserMd className="input-icon" />
              <input
                type="email"
                placeholder="ejemplo@medihana.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label>Contraseña</label>
            <div className="input-icon-wrapper">
              <FaLock className="input-icon" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>
          <button type="submit" className="btn-primary login-btn">
            <FaSignInAlt /> Iniciar Sesión
          </button>
        </form>
        <p className="login-footer">Sistema privado para personal autorizado</p>
      </div>
    </div>
  );
};

export default Login;