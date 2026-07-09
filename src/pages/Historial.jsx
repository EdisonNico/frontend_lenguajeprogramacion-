import React, { useState, useEffect } from 'react'
import Table from '../components/Table'
import Card from '../components/Card'
import { FaEdit, FaTrash, FaPlus, FaFileMedical } from 'react-icons/fa'
import api from '../services/api'

const Historial = () => {
  const [historial, setHistorial] = useState([])
  const [pacientes, setPacientes] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [formData, setFormData] = useState({
    pacienteId: '',
    fecha: '',
    diagnostico: '',
    tratamiento: '',
    notas: ''
  })

  useEffect(() => {
    fetchHistorial();
    fetchPacientes();
  }, []);

  const fetchHistorial = async () => {
    try {
      const data = await api.historiales.listar();
      setHistorial(data || []);
    } catch (error) {
      console.error("Error al cargar historiales médicos:", error);
    }
  };

  const fetchPacientes = async () => {
    try {
      const data = await api.pacientes.listar();
      setPacientes(data || []);
    } catch (error) {
      console.error("Error al cargar pacientes para historial:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      idPaciente: parseInt(formData.pacienteId),
      fecha: formData.fecha,
      diagnostico: formData.diagnostico,
      tratamiento: formData.tratamiento,
      observaciones: formData.notas
    }

    try {
      // Nota: El backend sólo admite registrar nuevos historiales por ahora
      await api.historiales.registrar(payload);
      await fetchHistorial();
      setShowModal(false);
      setEditing(null);
      setFormData({ pacienteId: '', fecha: '', diagnostico: '', tratamiento: '', notas: '' });
    } catch (error) {
      alert("Error al registrar historial médico: " + error.message);
    }
  }

  const columns = [
    { label: 'ID', key: 'id' },
    { label: 'Paciente', key: 'pacienteNombre' },
    { label: 'Fecha', key: 'fecha' },
    { label: 'Diagnóstico', key: 'diagnostico' },
    { label: 'Tratamiento', key: 'tratamiento' },
  ]

  const tableData = historial.map(h => ({
    id: h.id,
    pacienteNombre: h.paciente ? h.paciente.nombre : 'N/A',
    fecha: h.fecha,
    diagnostico: h.diagnostico,
    tratamiento: h.tratamiento,
    notas: h.observaciones
  }))

  return (
    <div>
      <div className="page-header">
        <h1>Historial Médico</h1>
        <button className="btn-primary" onClick={() => { setEditing(null); setFormData({ pacienteId: '', fecha: '', diagnostico: '', tratamiento: '', notas: '' }); setShowModal(true) }}>
          <FaPlus /> Nuevo Registro
        </button>
      </div>
      <Card>
        {tableData.length === 0 ? (
          <div className="no-results">No se encontraron registros médicos</div>
        ) : (
          <Table columns={columns} data={tableData} />
        )}
      </Card>

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>Nuevo Registro Médico</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Paciente</label>
                <select value={formData.pacienteId} onChange={e => setFormData({ ...formData, pacienteId: e.target.value })} required>
                  <option value="">Seleccione</option>
                  {pacientes.map(p => (
                    <option key={p.id} value={p.id}>{p.nombre} (DNI: {p.dni})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Fecha</label>
                <input type="date" value={formData.fecha} onChange={e => setFormData({ ...formData, fecha: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Diagnóstico</label>
                <textarea value={formData.diagnostico} onChange={e => setFormData({ ...formData, diagnostico: e.target.value })} rows="3" required />
              </div>
              <div className="form-group">
                <label>Tratamiento</label>
                <textarea value={formData.tratamiento} onChange={e => setFormData({ ...formData, tratamiento: e.target.value })} rows="3" />
              </div>
              <div className="form-group">
                <label>Notas adicionales</label>
                <textarea value={formData.notas} onChange={e => setFormData({ ...formData, notas: e.target.value })} rows="2" />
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
  )
}

export default Historial