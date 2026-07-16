import React, { useState, useEffect } from 'react';
import Table from '../components/Table';
import Card from '../components/Card';
import { FaEdit, FaTrash, FaPlus, FaSearch, FaUserInjured } from 'react-icons/fa';
import api from '../services/api';
import '../styles/tables.css';

const Pacientes = () => {
  const [pacientes, setPacientes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({ nombre: '', dni: '', email: '', telefono: '', direccion: '' });

  useEffect(() => {
    fetchPacientes();
  }, []);

  const fetchPacientes = async () => {
    try {
      const data = await api.pacientes.listar();
      const mapped = data.map(p => ({
        id: p.id,
        nombre: p.nombre,
        dni: p.dni,
        telefono: p.telefono,
        email: p.correo,
        direccion: p.direccion || ''
      }));
      setPacientes(mapped);
    } catch (error) {
      console.error("Error al cargar pacientes:", error);
    }
  };

  const filteredPacientes = pacientes.filter(paciente => {
    const term = searchTerm.toLowerCase();
    return (
      (paciente.id && paciente.id.toString().includes(term)) ||
      (paciente.dni && paciente.dni.toLowerCase().includes(term)) ||
      (paciente.nombre && paciente.nombre.toLowerCase().includes(term))
    );
  });

  const columns = [
    { label: 'ID', key: 'id' },
    { label: 'DNI', key: 'dni' },
    { label: 'Nombre', key: 'nombre' },
    { label: 'Email', key: 'email' },
    { label: 'Teléfono', key: 'telefono' },
  ];

  const handleDelete = async (paciente) => {
    if (confirm(`¿Eliminar a ${paciente.nombre}?`)) {
      try {
        await api.pacientes.eliminar(paciente.id);
        fetchPacientes();
      } catch (error) {
        alert("Error al eliminar paciente: " + error.message);
      }
    }
  };

  const handleEdit = (paciente) => {
    setEditing(paciente.id);
    setFormData({
      nombre: paciente.nombre,
      dni: paciente.dni,
      email: paciente.email || '',
      telefono: paciente.telefono || '',
      direccion: paciente.direccion || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      nombre: formData.nombre,
      dni: formData.dni,
      telefono: formData.telefono,
      correo: formData.email,
      estado: 1
    };

    try {
      if (editing) {
        await api.pacientes.actualizar(editing, payload);
      } else {
        await api.pacientes.registrar(payload);
      }
      await fetchPacientes();
      setShowModal(false);
      setEditing(null);
      setFormData({ nombre: '', dni: '', email: '', telefono: '', direccion: '' });
    } catch (error) {
      alert("Error al guardar paciente: " + error.message);
    }
  };

  // 🟢 Función para permitir solo números
  const soloNumeros = (e) => {
    const value = e.target.value.replace(/\D/g, '');
    e.target.value = value;
    return value;
  };

  const actions = [
    { icon: <FaEdit />, label: 'Editar', className: 'edit', handler: handleEdit },
    { icon: <FaTrash />, label: 'Eliminar', className: 'delete', handler: handleDelete },
  ];

  return (
    <div>
      <div className="page-header">
        <h1><FaUserInjured /> Pacientes</h1>
        <button className="btn-primary" onClick={() => { setEditing(null); setFormData({ nombre: '', dni: '', email: '', telefono: '', direccion: '' }); setShowModal(true); }}>
          <FaPlus /> Nuevo Paciente
        </button>
      </div>

      <div className="search-container">
        <div className="search-wrapper">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Buscar por ID, DNI o nombre..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      <Card>
        {filteredPacientes.length === 0 ? (
          <div className="no-results">No se encontraron resultados</div>
        ) : (
          <Table columns={columns} data={filteredPacientes} actions={actions} />
        )}
      </Card>

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>{editing ? 'Editar Paciente' : 'Nuevo Paciente'}</h2>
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
                <label>Email</label>
                <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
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

export default Pacientes;