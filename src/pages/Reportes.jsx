import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import { FaFilePdf, FaFileExcel, FaChartBar, FaChartLine, FaFileAlt } from 'react-icons/fa';
import api from '../services/api';
import '../styles/dashboard.css';

const Reportes = () => {
  const [tipoReporte, setTipoReporte] = useState('citas');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [resumen, setResumen] = useState({ totalFacturas: 0, totalPagado: 0, citasConfirmadas: 0 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchResumen();
  }, []);

  const fetchResumen = async () => {
    try {
      const [facturas, pagos, citas] = await Promise.all([
        api.facturacion.listar(),
        api.facturacion.listarPagos(),
        api.citas.listar()
      ]);

      const totalFacturas = (facturas || []).reduce((sum, f) => sum + parseFloat(f.monto || 0), 0);
      const totalPagado = (pagos || []).reduce((sum, p) => sum + parseFloat(p.monto || 0), 0);
      const citasConfirmadas = (citas || []).filter(c => c.estado === 1).length;

      setResumen({ totalFacturas, totalPagado, citasConfirmadas });
    } catch (error) {
      console.error("Error al cargar resumen:", error);
    }
  };

  const generarReporte = async () => {
    setLoading(true);
    try {
      let data, filename;

      switch (tipoReporte) {
        case 'citas': {
          const citas = await api.citas.listar();
          data = citas || [];
          filename = 'reporte_citas';
          const filtered = filtrarPorFecha(data);
          console.table(filtered.map(c => ({
            ID: c.id,
            Paciente: c.paciente?.nombre || 'N/A',
            Médico: c.medico?.nombre || 'N/A',
            Fecha: c.fecha,
            Hora: c.hora,
            Estado: estadoLabel(c.estado)
          })));
          alert(`📅 Reporte de Citas generado (${filtered.length} registros)\nRevisa la consola.`);
          break;
        }
        case 'facturas': {
          const facturas = await api.facturacion.listar();
          data = facturas || [];
          filename = 'reporte_facturas';
          const filtered = filtrarPorFecha(data);
          console.table(filtered.map(f => ({
            ID: f.id,
            Paciente: f.cita?.paciente?.nombre || 'N/A',
            Monto: `$${f.monto}`,
            'Fecha Emisión': f.fechaEmision,
            Estado: f.estadoPago === 1 ? 'Pagado' : 'Pendiente'
          })));
          alert(`💰 Reporte de Facturación generado (${filtered.length} registros)\nRevisa la consola.`);
          break;
        }
        case 'pagos': {
          const pagos = await api.facturacion.listarPagos();
          data = pagos || [];
          filename = 'reporte_pagos';
          const filtered = filtrarPorFecha(data);
          console.table(filtered.map(p => ({
            ID: p.id,
            Factura: p.factura?.id || 'N/A',
            Paciente: p.factura?.cita?.paciente?.nombre || 'N/A',
            Monto: `$${p.monto}`,
            Método: p.metodo,
            Fecha: p.fecha
          })));
          alert(`💳 Reporte de Pagos generado (${filtered.length} registros)\nRevisa la consola.`);
          break;
        }
        case 'pacientes': {
          const pacientes = await api.pacientes.listar();
          data = pacientes || [];
          filename = 'reporte_pacientes';
          console.table(data.map(p => ({
            ID: p.id,
            DNI: p.dni,
            Nombre: p.nombre,
            Email: p.correo || 'N/A',
            Teléfono: p.telefono || 'N/A'
          })));
          alert(`👥 Reporte de Pacientes generado (${data.length} registros)\nRevisa la consola.`);
          break;
        }
        default:
          alert('Tipo de reporte no soportado');
      }

      if (data && data.length > 0) {
        exportarCSV(data, filename);
      }
    } catch (error) {
      alert("Error al generar reporte: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const estadoLabel = (estado) => {
    switch (estado) {
      case 1: return 'Programada';
      case 2: return 'Atendida';
      case 3: return 'Cancelada';
      case 4: return 'Reprogramada';
      default: return 'Desconocido';
    }
  };

  const filtrarPorFecha = (data) => {
    if (!fechaInicio && !fechaFin) return data;
    return data.filter(item => {
      const fechaItem = item.fecha || item.fechaEmision || item.fechaPago || '';
      if (fechaInicio && fechaItem < fechaInicio) return false;
      if (fechaFin && fechaItem > fechaFin) return false;
      return true;
    });
  };

  const exportarCSV = (data, filename) => {
    if (data.length === 0) return;
    const keys = Object.keys(data[0]);
    const csvRows = [];
    csvRows.push(keys.join(','));
    for (const row of data) {
      const values = keys.map(key => {
        const val = row[key];
        const str = (val === null || val === undefined) ? '' : typeof val === 'object' ? JSON.stringify(val) : String(val);
        return str.includes(',') ? `"${str}"` : str;
      });
      csvRows.push(values.join(','));
    }
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}_${fechaInicio || 'inicio'}_${fechaFin || 'fin'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <h1><FaFileAlt /> Reportes</h1>
      <div className="stats-grid" style={{ marginBottom: '2rem' }}>
        <div className="stat-card" style={{ borderLeftColor: '#2c7da0' }}>
          <div className="stat-icon" style={{ background: '#e6f0f7', color: '#2c7da0' }}>
            <FaChartBar />
          </div>
          <div className="stat-info">
            <h3>Facturación Total</h3>
            <p>${resumen.totalFacturas.toFixed(2)}</p>
          </div>
        </div>
        <div className="stat-card" style={{ borderLeftColor: '#059669' }}>
          <div className="stat-icon" style={{ background: '#d1fae5', color: '#059669' }}>
            <FaChartLine />
          </div>
          <div className="stat-info">
            <h3>Total Pagado</h3>
            <p>${resumen.totalPagado.toFixed(2)}</p>
          </div>
        </div>
        <div className="stat-card" style={{ borderLeftColor: '#2563eb' }}>
          <div className="stat-icon" style={{ background: '#dbeafe', color: '#2563eb' }}>
            <FaChartBar />
          </div>
          <div className="stat-info">
            <h3>Citas Confirmadas</h3>
            <p>{resumen.citasConfirmadas}</p>
          </div>
        </div>
      </div>

      <Card title="Generador de Reportes">
        <div className="form-group">
          <label>Tipo de reporte</label>
          <select value={tipoReporte} onChange={e => setTipoReporte(e.target.value)}>
            <option value="citas">Reporte de Citas</option>
            <option value="facturas">Reporte de Facturación</option>
            <option value="pagos">Reporte de Pagos</option>
            <option value="pacientes">Reporte de Pacientes</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <div className="form-group" style={{ flex: 1, minWidth: '160px' }}>
            <label>Fecha inicio</label>
            <input type="date" value={fechaInicio} onChange={e => setFechaInicio(e.target.value)} />
          </div>
          <div className="form-group" style={{ flex: 1, minWidth: '160px' }}>
            <label>Fecha fin</label>
            <input type="date" value={fechaFin} onChange={e => setFechaFin(e.target.value)} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button className="btn-primary" onClick={generarReporte} disabled={loading}>
            <FaFilePdf /> {loading ? 'Generando...' : 'Generar PDF'}
          </button>
          <button className="btn-primary" onClick={generarReporte} disabled={loading} style={{ background: '#059669' }}>
            <FaFileExcel /> Exportar CSV
          </button>
        </div>
      </Card>

      <Card title="Reportes Rápidos" style={{ marginTop: '1.5rem' }}>
        <ul className="recent-list">
          <li>
            <button className="btn-link" onClick={async () => {
              try {
                const citas = await api.citas.listar();
                const mes = new Date().toISOString().slice(0, 7);
                const delMes = (citas || []).filter(c => c.fecha && c.fecha.startsWith(mes));
                console.table(delMes.map(c => ({ ID: c.id, Paciente: c.paciente?.nombre, Fecha: c.fecha, Hora: c.hora })));
                alert(`📅 Citas del mes actual: ${delMes.length} registros\nRevisa la consola.`);
              } catch (e) { alert(e.message); }
            }}>
              📅 Citas del mes actual
            </button>
          </li>
          <li>
            <button className="btn-link" onClick={async () => {
              try {
                const facturas = await api.facturacion.listarPendientes();
                console.table((facturas || []).map(f => ({ ID: f.id, Paciente: f.cita?.paciente?.nombre, Monto: `$${f.monto}` })));
                alert(`💰 Facturas pendientes: ${(facturas || []).length} registros\nRevisa la consola.`);
              } catch (e) { alert(e.message); }
            }}>
              💰 Facturas pendientes
            </button>
          </li>
          <li>
            <button className="btn-link" onClick={async () => {
              try {
                const medicos = await api.medicos.listar();
                const citas = await api.citas.listar();
                const top = (medicos || []).map(m => ({
                  Médico: m.nombre,
                  'Total Citas': (citas || []).filter(c => c.medico?.id === m.id).length
                })).sort((a, b) => b['Total Citas'] - a['Total Citas']);
                console.table(top);
                alert(`👨‍⚕️ Médicos más solicitados: ${top.length} registros\nRevisa la consola.`);
              } catch (e) { alert(e.message); }
            }}>
              👨‍⚕️ Médicos más solicitados
            </button>
          </li>
        </ul>
      </Card>
    </div>
  );
};

export default Reportes;