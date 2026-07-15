import React, { useState, useEffect } from 'react';
import Table from '../components/Table';
import Card from '../components/Card';
import { FaPlus, FaPrint, FaFileInvoice } from 'react-icons/fa';
import api from '../services/api';

const Facturas = () => {
  const [facturas, setFacturas] = useState([]);
  const [citasAtendidas, setCitasAtendidas] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    citaId: '',
    monto: '',
    fechaEmision: ''
  });

  useEffect(() => {
    fetchFacturas();
    fetchCitasAtendidas();
  }, []);

  const fetchFacturas = async () => {
    try {
      const data = await api.facturacion.listar();
      setFacturas(data || []);
    } catch (error) {
      console.error("Error al cargar facturas:", error);
    }
  };

  const fetchCitasAtendidas = async () => {
    try {
      const data = await api.citas.listar();
      const atendidas = data.filter(c => c.estado === 2);
      setCitasAtendidas(atendidas);
    } catch (error) {
      console.error("Error al cargar citas atendidas:", error);
    }
  };

  const handlePrint = (fact) => {
    alert(`Imprimiendo factura #${fact.id} - Paciente: ${fact.pacienteNombre} - Monto: $${fact.montoRaw}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      idCita: parseInt(formData.citaId),
      monto: parseFloat(formData.monto),
      fechaEmision: formData.fechaEmision
    };

    try {
      await api.facturacion.emitir(payload);
      await fetchFacturas();
      await fetchCitasAtendidas();
      setShowModal(false);
      setFormData({ citaId: '', monto: '', fechaEmision: '' });
    } catch (error) {
      alert("Error al emitir factura: " + error.message);
    }
  };

  const columns = [
    { label: 'ID', key: 'id' },
    { label: 'Paciente', key: 'pacienteNombre' },
    { label: 'Cita ID', key: 'citaId' },
    { label: 'Monto', key: 'monto' },
    { label: 'Fecha Emisión', key: 'fecha' },
    {
      label: 'Estado',
      key: 'estado',
      render: (row) => (
        <span className={`status-badge ${row.estado === 'Pagado' ? 'status-pagado' : 'status-pendiente'}`}>
          {row.estado}
        </span>
      )
    },
  ];

  const actions = [
    { icon: <FaPrint />, label: 'Imprimir', className: 'view', handler: handlePrint }
  ];

  const tableData = facturas.map(f => ({
    id: f.id,
    pacienteNombre: f.cita && f.cita.paciente ? f.cita.paciente.nombre : 'N/A',
    citaId: f.cita ? f.cita.id : 'N/A',
    monto: `$${f.monto}`,
    montoRaw: f.monto,
    fecha: f.fechaEmision,
    estado: f.estadoPago === 1 ? 'Pagado' : 'Pendiente'
  }));

  return (
    <div>
      <div className="page-header">
        <h1><FaFileInvoice /> Facturas</h1>
        <button className="btn-primary" onClick={() => { setFormData({ citaId: '', monto: '', fechaEmision: '' }); setShowModal(true); }}>
          <FaPlus /> Nueva Factura
        </button>
      </div>
      <Card>
        {tableData.length === 0 ? (
          <div className="no-results">No se encontraron facturas</div>
        ) : (
          <Table columns={columns} data={tableData} actions={actions} />
        )}
      </Card>

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>Nueva Factura</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Cita Atendida</label>
                <select value={formData.citaId} onChange={e => setFormData({ ...formData, citaId: e.target.value })} required>
                  <option value="">Seleccione cita del paciente</option>
                  {citasAtendidas.map(c => (
                    <option key={c.id} value={c.id}>Cita #{c.id} - Paciente: {c.paciente ? c.paciente.nombre : 'N/A'} (Fecha: {c.fecha})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Monto</label>
                <input type="number" step="0.01" value={formData.monto} onChange={e => setFormData({ ...formData, monto: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Fecha de Emisión</label>
                <input type="date" value={formData.fechaEmision} onChange={e => setFormData({ ...formData, fechaEmision: e.target.value })} required />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Facturas;