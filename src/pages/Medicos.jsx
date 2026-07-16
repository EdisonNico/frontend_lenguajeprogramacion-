import React, { useState, useEffect } from 'react';
import Table from '../components/Table';
import Card from '../components/Card';
import { FaEdit, FaTrash, FaPlus, FaSearch, FaUserMd } from 'react-icons/fa';
import api from '../services/api';
import '../styles/tables.css';

const Medicos = () => {
  const [medicos, setMedicos] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    dni: '',
    horarioDisponible: '',
    telefono: ''
  });

  useEffect(() => {
    fetchMedicos();
  }, []);

  const fetchMedicos = async () => {
    try {
      const data = await api.medicos.listar();
      setMedicos(data || []);
    } catch (error) {
      console.error("Error al cargar médicos:", error);
    }
  };

  const filteredMedicos = medicos.filter(medico => {
    const term = searchTerm.toLowerCase();
    return (
      (medico.id && medico.id.toString().includes(term)) ||
      (medico.dni && medico.dni.toLowerCase().includes(term)) ||
      (medico.nombre && medico.nombre.toLowerCase().includes(term)) ||
      (medico.horarioDisponible && medico.horarioDisponible.toLowerCase().includes(term))
    );
  });

  const columns = [
    { label: 'ID', key: 'id' },
    { label: 'DNI', key: 'dni' },
    { label: 'Nombre', key: 'nombre' },
    { label: 'Horario', key: 'horarioDisponible' },
    { label: 'Teléfono', key: 'telefono' },
  ];

  const handleDelete = async (medico) => {
    if (confirm(`¿Eliminar a ${medico.nombre}?`)) {
      try {
        await api.medicos.eliminar(medico.id);
        fetchMedicos();
      } catch (error) {
        alert("Error al eliminar médico: " + error.message);
      }
    }
  };

  const handleEdit = (medico) => {
    setEditing(medico.id);
    setFormData({
      nombre: medico.nombre,
      dni: medico.dni,
      horarioDisponible: medico.horarioDisponible || '',
      telefono: medico.telefono || ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      nombre: formData.nombre,
      dni: formData.dni,
      horarioDisponible: formData.horarioDisponible,
      telefono: formData.telefono,
      estado: 1
    };

    try {
      if (editing) {
        await api.medicos.actualizar(editing, payload);
      } else {
        await api.medicos.registrar(payload);
      }
      await fetchMedicos();
      setShowModal(false);
      setEditing(null);
      setFormData({ nombre: '', dni: '', horarioDisponible: '', telefono: '' });
    } catch (error) {
      alert("Error al guardar médico: " + error.message);
    }
  };

  const actions = [
    { icon: <FaEdit />, label: 'Editar', className: 'edit', handler: handleEdit },
    { icon: <FaTrash />, label: 'Eliminar', className: 'delete', handler: handleDelete },
  ];

  return (
    <div>
      <div className="page-header">
        <h1><FaUserMd /> Médicos</h1>
        <button className="btn-primary" onClick={() => { setEditing(null); setFormData({ nombre: '', dni: '', horarioDisponible: '', telefono: '' }); setShowModal(true); }}>
          <FaPlus /> Nuevo Médico
        </button>
      </div>

      <div className="search-container">
        <div className="search-wrapper">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Buscar por ID, DNI, nombre o horario..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      <Card>
        {filteredMedicos.length === 0 ? (
          <div className="no-results">No se encontraron resultados</div>
        ) : (
          <Table columns={columns} data={filteredMedicos} actions={actions} />
        )}
      </Card>

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>{editing ? 'Editar Médico' : 'Nuevo Médico'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nombre</label>
                <input value={formData.nombre} onChange={e => setFormData({ ...formData, nombre: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>DNI</label>
                <input 
                  type="text"
                  value={formData.dni} 
                  onChange={e => {
                    const soloNumerosValue = e.target.value.replace(/\D/g, '');
                    setFormData({ ...formData, dni: soloNumerosValue });
                  }} 
                  required 
                  placeholder="Solo números"
                />
              </div>
              <div className="form-group">
                <label>Horario Disponible</label>
                <input value={formData.horarioDisponible} onChange={e => setFormData({ ...formData, horarioDisponible: e.target.value })} placeholder="Ej: Lun-Vie 8am-2pm" required />
              </div>
              <div className="form-group">
                <label>Teléfono</label>
                <input 
                  type="text"
                  value={formData.telefono} 
                  onChange={e => {
                    const soloNumerosValue = e.target.value.replace(/\D/g, '');
                    setFormData({ ...formData, telefono: soloNumerosValue });
                  }} 
                  placeholder="Solo números"
                />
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

export default Medicos;