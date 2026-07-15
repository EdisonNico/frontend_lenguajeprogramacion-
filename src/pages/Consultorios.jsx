import React, { useState, useEffect } from 'react';
import Table from '../components/Table';
import Card from '../components/Card';
import { FaEdit, FaTrash, FaPlus, FaMapPin } from 'react-icons/fa';
import api from '../services/api';

const Consultorios = () => {
  const [consultorios, setConsultorios] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({ nombre: '', ubicacion: '', telefono: '' });

  useEffect(() => {
    fetchConsultorios();
  }, []);

  const fetchConsultorios = async () => {
    try {
      const data = await api.consultorios.listar();
      setConsultorios(data || []);
    } catch (error) {
      console.error("Error al cargar consultorios:", error);
    }
  };

  const columns = [
    { label: 'ID', key: 'id' },
    { label: 'Nombre', key: 'nombre' },
    { label: 'Ubicación', key: 'ubicacion' },
    { label: 'Teléfono', key: 'telefono' },
  ];

  const handleDelete = async (c) => {
    if (confirm(`¿Eliminar consultorio ${c.nombre}?`)) {
      try {
        await api.consultorios.eliminar(c.id);
        fetchConsultorios();
      } catch (error) {
        alert("Error al eliminar consultorio: " + error.message);
      }
    }
  };

  const handleEdit = (c) => {
    setEditing(c.id);
    setFormData({ nombre: c.nombre, ubicacion: c.ubicacion || '', telefono: c.telefono || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.consultorios.actualizar(editing, formData);
      } else {
        await api.consultorios.registrar(formData);
      }
      await fetchConsultorios();
      setShowModal(false);
      setEditing(null);
      setFormData({ nombre: '', ubicacion: '', telefono: '' });
    } catch (error) {
      alert("Error al guardar consultorio: " + error.message);
    }
  };

  const actions = [
    { icon: <FaEdit />, label: '', className: 'edit', handler: handleEdit },
    { icon: <FaTrash />, label: '', className: 'delete', handler: handleDelete },
  ];

  return (
    <div>
      <div className="page-header">
        <h1><FaMapPin /> Consultorios</h1>
        <button className="btn-primary" onClick={() => { setEditing(null); setFormData({ nombre: '', ubicacion: '', telefono: '' }); setShowModal(true); }}>
          <FaPlus /> Nuevo Consultorio
        </button>
      </div>
      <Card>
        <Table columns={columns} data={consultorios} actions={actions} />
      </Card>

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>{editing ? 'Editar Consultorio' : 'Nuevo Consultorio'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nombre</label>
                <input value={formData.nombre} onChange={e => setFormData({ ...formData, nombre: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Ubicación</label>
                <input value={formData.ubicacion} onChange={e => setFormData({ ...formData, ubicacion: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Teléfono</label>
                <input value={formData.telefono} onChange={e => setFormData({ ...formData, telefono: e.target.value })} />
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

export default Consultorios;