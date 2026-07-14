import React from 'react';
import { useAuth } from '../context/AuthContext';
import { FiMenu, FiLogOut, FiUser } from 'react-icons/fi';
import '../styles/layout.css';

const Navbar = ({ toggleSidebar }) => {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <button className="menu-btn" onClick={toggleSidebar} aria-label="Toggle sidebar">
          <FiMenu size={24} />
        </button>
        <span className="navbar-brand">
          Medi<span>Hana</span>
        </span>
      </div>
      <div className="navbar-right">
        <div className="navbar-user">
          <FiUser size={18} />
          <span className="user-name">Hola, {user?.name || 'Usuario'}</span>
        </div>
        <button className="logout-btn" onClick={logout}>
          <FiLogOut /> Salir
        </button>
      </div>
    </nav>
  );
};

export default Navbar;