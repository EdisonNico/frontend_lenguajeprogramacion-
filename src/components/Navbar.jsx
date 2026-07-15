import React from 'react';
import { useAuth } from '../context/AuthContext';
import { FiMenu, FiLogOut, FiUser } from 'react-icons/fi';
import '../styles/layout.css';

const Navbar = ({ toggleSidebar }) => {
  const { user, logout } = useAuth();

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <button className="menu-btn" onClick={toggleSidebar} aria-label="Toggle sidebar">
          <FiMenu size={24} />
        </button>
        <div className="navbar-brand">
          <span className="brand-icon">🏥</span>
          <span className="brand-text">MediHana</span>
        </div>
      </div>

      <div className="navbar-right">
        <div className="user-profile">
          <div className="user-avatar">
            {user?.name ? getInitials(user.name) : <FiUser />}
          </div>
          <span className="user-name">Hola, {user?.name || 'Usuario'}</span>
        </div>
        <button className="logout-btn" onClick={logout}>
          <FiLogOut />
          <span>Salir</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;