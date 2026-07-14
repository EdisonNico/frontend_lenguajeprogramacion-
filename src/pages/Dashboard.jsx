import React from 'react';
import Card from '../components/Card';
import { FaUsers, FaUserMd, FaCalendarCheck, FaMoneyBillWave, FaClock, FaCreditCard } from 'react-icons/fa';
import { mockCitas, mockFacturas } from '../data/mockData';
import '../styles/dashboard.css';

const Dashboard = () => {
  const stats = [
    { title: 'Pacientes', value: 124, icon: <FaUsers />, color: '#2c7da0' },
    { title: 'Médicos', value: 18, icon: <FaUserMd />, color: '#61a5c2' },
    { title: 'Citas Hoy', value: 32, icon: <FaCalendarCheck />, color: '#0b2b3d' },
    { title: 'Facturación (mes)', value: '$12,450', icon: <FaMoneyBillWave />, color: '#059669' },
  ];

  // Datos de ejemplo para gráfico
  const chartData = [28, 45, 32, 56, 40, 70, 50];

  return (
    <div className="dashboard">
      <h1>Panel de Control</h1>

      <div className="stats-grid">
        {stats.map((stat, idx) => (
          <div key={idx} className="stat-card" style={{ borderLeftColor: stat.color }}>
            <div className="stat-icon" style={{ background: `${stat.color}20`, color: stat.color }}>
              {stat.icon}
            </div>
            <div className="stat-info">
              <h3>{stat.title}</h3>
              <p>{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <Card title={<><FaClock /> Próximas citas</>}>
          <ul className="recent-list">
            {mockCitas.slice(0, 4).map((cita) => (
              <li key={cita.id}>
                <span>
                  <strong>{cita.pacienteId === 1 ? 'Ana García' : 'Carlos Ruiz'}</strong>
                  {' '}- {cita.hora}
                </span>
                <span className={`badge ${cita.estado === 'Confirmada' ? 'badge-success' : 'badge-warning'}`}>
                  {cita.estado}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title={<><FaCreditCard /> Pagos recientes</>}>
          <ul className="recent-list">
            {mockFacturas.slice(0, 3).map((fact) => (
              <li key={fact.id}>
                <span>Factura #{fact.id} - ${fact.monto}</span>
                <span className={`badge ${fact.estado === 'Pagado' ? 'badge-success' : 'badge-warning'}`}>
                  {fact.estado}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Resumen de citas (última semana)">
          <div className="chart-bars">
            {chartData.map((value, i) => (
              <div
                key={i}
                className="chart-bar"
                style={{ height: `${(value / 70) * 80}px` }}
                title={`${value} citas`}
              />
            ))}
          </div>
          <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: '#64748b' }}>
            Lun &nbsp; Mar &nbsp; Mié &nbsp; Jue &nbsp; Vie &nbsp; Sáb &nbsp; Dom
          </p>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;