import React, { useState, useEffect } from 'react';
import Table from '../components/Table';
import Card from '../components/Card';
import { FaPlus, FaCreditCard } from 'react-icons/fa';
import api from '../services/api';

const Pagos = () => {
  const [pagos, setPagos] = useState([]);
  const [facturasPendientes, setFacturasPendientes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    facturaId: '',
    monto: '',
    fecha: '',
    metodo: 'Efectivo'
  });

  useEffect(() => {
    fetchPagos();
    fetchFacturasPendientes();
  }, []);

  const fetchPagos = async () => {
    try {
      const data = await api.facturacion.listarPagos();
      setPagos(data || []);
    } catch (error) {
      console.error("Error al cargar pagos:", error);
    }
  };

  const fetchFacturasPendientes = async () => {
    try {
      const data = await api.facturacion.listarPendientes();
      setFacturasPendientes(data || []);
    } catch (error) {
      console.error("Error al cargar facturas pendientes:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      idFactura: parseInt(formData.facturaId),
      monto: parseFloat(formData.monto),
      metodo: formData.metodo,
      fecha: formData.fecha
    };

    try {
      await api.facturacion.registrarPago(payload);
      await fetchPagos();
      await fetchFacturasPendientes();
      setShowModal(false);
      setFormData({ facturaId: '', monto: '', fecha: '', metodo: 'Efectivo' });
    } catch (error) {
      alert("Error al registrar pago: " + error.message);
    }
  };

  const columns = [
    { label: 'ID', key: 'id' },
    { label: 'Factura ID', key: 'facturaId' },
    { label: 'Paciente', key: 'pacienteNombre' },
    { label: 'Monto', key: 'monto' },
    { label: 'Fecha', key: 'fecha' },
    { label: 'Método', key: 'metodo' },
  ];

  const tableData = pagos.map(p => ({
    id: p.id,
    facturaId: p.factura ? p.factura.id : 'N/A',
    pacienteNombre: p.factura && p.factura.cita && p.factura.cita.paciente ? p.factura.cita.paciente.nombre : 'N/A',
    monto: `$${p.monto}`,
    fecha: p.fecha,
    metodo: p.metodo,
  }));

  return (
    <div>
      <div className="page-header">
        <h1><FaCreditCard /> Pagos</h1>
        <button className="btn-primary" onClick={() => { setFormData({ facturaId: '', monto: '', fecha: '', metodo: 'Efectivo' }); setShowModal(true); }}>
          <FaPlus /> Registrar Pago
        </button>
      </div>
      <Card>
        {tableData.length === 0 ? (
          <div className="no-results">No se encontraron pagos en caja</div>
        ) : (
          <Table columns={columns} data={tableData} />
        )}
      </Card>

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>Registrar Pago</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Factura Pendiente</label>
                <select value={formData.facturaId} onChange={e => {
                  const selectedFactura = facturasPendientes.find(f => f.id === parseInt(e.target.value));
                  setFormData({
                    ...formData,
                    facturaId: e.target.value,
                    monto: selectedFactura ? selectedFactura.monto : ''
                  });
                }} required>
                  <option value="">Seleccione factura</option>
                  {facturasPendientes.map(f => (
                    <option key={f.id} value={f.id}>Factura #{f.id} - Paciente: {f.cita && f.cita.paciente ? f.cita.paciente.nombre : 'N/A'} (Monto: ${f.monto})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Monto</label>
                <input type="number" step="0.01" value={formData.monto} onChange={e => setFormData({ ...formData, monto: e.target.value })} required disabled />
              </div>
              <div className="form-group">
                <label>Fecha de Pago</label>
                <input type="date" value={formData.fecha} onChange={e => setFormData({ ...formData, fecha: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Método de pago</label>
                <select value={formData.metodo} onChange={e => setFormData({ ...formData, metodo: e.target.value })}>
                  <option value="Efectivo">Efectivo</option>
                  <option value="Tarjeta Crédito">Tarjeta Crédito</option>
                  <option value="Tarjeta Débito">Tarjeta Débito</option>
                  <option value="Transferencia">Transferencia</option>
                </select>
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

export default Pagos;