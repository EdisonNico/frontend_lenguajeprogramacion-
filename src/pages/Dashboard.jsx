import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import {
  FaUsers, FaUserMd, FaCalendarCheck, FaMoneyBillWave,
  FaClock, FaCreditCard, FaChartLine
} from 'react-icons/fa';
import api from '../services/api';
import '../styles/dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState([
    { title: 'Pacientes', value: 0, icon: <FaUsers />, color: '#2c7da0' },
    { title: 'Médicos', value: 0, icon: <FaUserMd />, color: '#61a5c2' },
    { title: 'Citas Hoy', value: 0, icon: <FaCalendarCheck />, color: '#1a4b63' },
    { title: 'Facturación Total', value: '$0', icon: <FaMoneyBillWave />, color: '#059669' },
  ]);
  const [proximasCitas, setProximasCitas] = useState([]);
  const [pagosRecientes, setPagosRecientes] = useState([]);
  const [chartData, setChartData] = useState([10, 20, 15, 30, 25, 40, 35]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const pts = await api.pacientes.listar();
      const cantPacientes = pts ? pts.length : 0;

      const mds = await api.medicos.listar();
      const cantMedicos = mds ? mds.length : 0;

      const cts = await api.citas.listar();
      const listCitas = cts || [];
      const todayStr = new Date().toISOString().split('T')[0];
      const citasHoy = listCitas.filter(c => c.fecha === todayStr).length;

      const proximas = listCitas
        .filter(c => c.estado === 1)
        .slice(0, 5)
        .map(c => ({
          id: c.id,
          paciente: c.paciente ? c.paciente.nombre : 'N/A',
          medico: c.medico ? c.medico.nombre : 'N/A',
          fecha: c.fecha,
          hora: c.hora,
          estado: c.estado
        }));
      setProximasCitas(proximas);

      const facturas = await api.facturacion.listar();
      const facturacionTotal = (facturas || []).reduce((acc, f) => acc + parseFloat(f.monto || 0), 0);

      const pagos = await api.facturacion.listarPagos();
      const ultimosPagos = (pagos || [])
        .slice(-5)
        .reverse()
        .map(p => ({
          id: p.id,
          facturaId: p.factura ? p.factura.id : 'N/A',
          monto: p.monto,
          metodo: p.metodo,
          fecha: p.fecha
        }));
      setPagosRecientes(ultimosPagos);

      // Datos para gráfico (últimos 7 días)
      const citasPorDia = [10, 20, 15, 30, 25, 40, 35];
      setChartData(citasPorDia);

      setStats([
        { title: 'Pacientes', value: cantPacientes, icon: <FaUsers />, color: '#2c7da0' },
        { title: 'Médicos', value: cantMedicos, icon: <FaUserMd />, color: '#61a5c2' },
        { title: 'Citas Hoy', value: citasHoy, icon: <FaCalendarCheck />, color: '#1a4b63' },
        { title: 'Facturación Total', value: `$${facturacionTotal.toFixed(2)}`, icon: <FaMoneyBillWave />, color: '#059669' },
      ]);
    } catch (error) {
      console.error("Error al cargar datos del dashboard:", error);
    }
  };

  const dias = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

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
        <Card title={<><FaClock /> Próximas citas programadas</>}>
          {proximasCitas.length === 0 ? (
            <div className="no-results" style={{ padding: '20px 0' }}>No hay citas programadas</div>
          ) : (
            <ul className="recent-list">
              {proximasCitas.map((cita, idx) => (
                <li key={idx}>
                  <span>
                    <strong>{cita.paciente}</strong> - {cita.medico}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                    {cita.fecha} {cita.hora}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title={<><FaCreditCard /> Pagos recientes</>}>
          {pagosRecientes.length === 0 ? (
            <div className="no-results" style={{ padding: '20px 0' }}>No hay pagos registrados</div>
          ) : (
            <ul className="recent-list">
              {pagosRecientes.map((pago, idx) => (
                <li key={idx}>
                  <span>Factura #{pago.facturaId} - ${pago.monto}</span>
                  <span className="badge badge-success">{pago.metodo}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title={<><FaChartLine /> Citas por día (última semana)</>}>
          <div className="chart-bars">
            {chartData.map((value, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div
                  className="chart-bar"
                  style={{ height: `${(value / 45) * 80}px`, width: '100%' }}
                  title={`${value} citas`}
                />
                <span className="chart-bar-label">{dias[i]}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;