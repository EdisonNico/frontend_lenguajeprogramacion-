import React, { useState, useEffect } from 'react'
import Card from '../components/Card'
import { 
  FaUsers, FaUserMd, FaCalendarCheck, FaMoneyBillWave 
} from 'react-icons/fa'
import api from '../services/api'
import '../styles/dashboard.css'

const Dashboard = () => {
  const [stats, setStats] = useState([
    { title: 'Pacientes', value: 0, icon: <FaUsers />, color: '#2c7da0' },
    { title: 'Médicos', value: 0, icon: <FaUserMd />, color: '#61a5c2' },
    { title: 'Citas Hoy', value: 0, icon: <FaCalendarCheck />, color: '#2c7da0' },
    { title: 'Facturación Total', value: '$0', icon: <FaMoneyBillWave />, color: '#61a5c2' },
  ])
  const [proximasCitas, setProximasCitas] = useState([])
  const [pagosRecientes, setPagosRecientes] = useState([])

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // 1. Pacientes
      const pts = await api.pacientes.listar();
      const cantPacientes = pts ? pts.length : 0;

      // 2. Medicos
      const mds = await api.medicos.listar();
      const cantMedicos = mds ? mds.length : 0;

      // 3. Citas
      const cts = await api.citas.listar();
      const listCitas = cts || [];
      const todayStr = new Date().toISOString().split('T')[0];
      const citasHoy = listCitas.filter(c => c.fecha === todayStr).length;

      // Próximas citas (primeras 5 programadas)
      const proximas = listCitas
        .filter(c => c.estado === 1) // Programada
        .slice(0, 5)
        .map(c => `${c.paciente ? c.paciente.nombre : 'N/A'} - ${c.medico ? c.medico.nombre : 'N/A'} - ${c.fecha} ${c.hora}`);
      setProximasCitas(proximas);

      // 4. Facturación y Pagos
      const facturas = await api.facturacion.listar();
      const facturacionTotal = (facturas || []).reduce((acc, f) => acc + parseFloat(f.monto), 0);

      const pagos = await api.facturacion.listarPagos();
      const ultimosPagos = (pagos || [])
        .slice(-5)
        .reverse()
        .map(p => `Factura #${p.factura ? p.factura.id : 'N/A'} - $${p.monto} - ${p.metodo}`);
      setPagosRecientes(ultimosPagos);

      // Actualizar stats
      setStats([
        { title: 'Pacientes', value: cantPacientes, icon: <FaUsers />, color: '#2c7da0' },
        { title: 'Médicos', value: cantMedicos, icon: <FaUserMd />, color: '#61a5c2' },
        { title: 'Citas Hoy', value: citasHoy, icon: <FaCalendarCheck />, color: '#2c7da0' },
        { title: 'Facturación Total', value: `$${facturacionTotal.toFixed(2)}`, icon: <FaMoneyBillWave />, color: '#61a5c2' },
      ]);

    } catch (error) {
      console.error("Error al cargar datos del dashboard:", error);
    }
  };

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <div className="stats-grid">
        {stats.map((stat, idx) => (
          <div key={idx} className="stat-card" style={{ borderTopColor: stat.color }}>
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-info">
              <h3>{stat.title}</h3>
              <p>{stat.value}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="dashboard-grid">
        <Card title="Próximas citas programadas">
          {proximasCitas.length === 0 ? (
            <div className="no-results" style={{ padding: '20px 0' }}>No hay citas programadas</div>
          ) : (
            <ul className="recent-list">
              {proximasCitas.map((cita, idx) => (
                <li key={idx}>{cita}</li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Pagos recientes (caja)">
          {pagosRecientes.length === 0 ? (
            <div className="no-results" style={{ padding: '20px 0' }}>No hay pagos registrados</div>
          ) : (
            <ul className="recent-list">
              {pagosRecientes.map((pago, idx) => (
                <li key={idx}>{pago}</li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}

export default Dashboard