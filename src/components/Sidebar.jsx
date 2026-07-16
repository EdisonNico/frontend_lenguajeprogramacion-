import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  FiHome, FiUsers, FiUserPlus, FiBook,
  FiCalendar, FiFileText, FiDollarSign, FiCreditCard, FiBarChart2,
  FiHeart
} from 'react-icons/fi';
import '../styles/layout.css';

const Sidebar = ({ isOpen }) => {
  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: <FiHome /> },
    { path: '/pacientes', label: 'Pacientes', icon: <FiUsers /> },
    { path: '/medicos', label: 'Médicos', icon: <FiUserPlus /> },
    { path: '/especialidades', label: 'Especialidades', icon: <FiBook /> },
    // { path: '/consultorios', label: 'Consultorios', icon: <FiMapPin /> }, // ELIMINADO
    { path: '/citas', label: 'Citas', icon: <FiCalendar /> },
    { path: '/historial', label: 'Historial Médico', icon: <FiFileText /> },
    { path: '/facturas', label: 'Facturas', icon: <FiDollarSign /> },
    { path: '/pagos', label: 'Pagos', icon: <FiCreditCard /> },
    { path: '/reportes', label: 'Reportes', icon: <FiBarChart2 /> },
  ];

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <FiHeart className="logo-icon" />
          <span className="logo-text">MediHana</span>
        </div>
        <div className="sidebar-subtitle">Sistema Clínico</div>
      </div>
      <nav className="sidebar-nav">
        <ul className="nav-list">
          {menuItems.map((item) => (
            <li key={item.path} className="nav-item">
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  isActive ? 'nav-link active' : 'nav-link'
                }
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="sidebar-footer">
        <span>v2.0</span>
        <span>© MediHana</span>
      </div>
    </aside>
  );
};

export default Sidebar;