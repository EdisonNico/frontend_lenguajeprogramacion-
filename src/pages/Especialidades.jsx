import React, { useState, useEffect } from 'react';
import Table from '../components/Table';
import Card from '../components/Card';
import { FaEdit, FaTrash, FaPlus, FaBook } from 'react-icons/fa';
import api from '../services/api';

const Especialidades = () => {
  const [especialidades, setEspecialidades] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({ nombre: '', descripcion: '' });

  useEffect(() => {
    fetchEspecialidades();
  }, []);

  const fetchEspecialidades = async () => {
    try {
      const data = await api.especialidades.listar();
      setEspecialidades(data || []);
    } catch (error) {
      console.error("Error al cargar especialidades:", error);
    }
  };

  const columns = [
    { label: 'ID', key: 'id' },
    { label: 'Nombre', key: 'nombre' },
    { label: 'Descripción', key: 'descripcion' },
  ];

  const handleDelete = async (esp) => {
    if (confirm(`¿Eliminar especialidad ${esp.nombre}?`)) {
      try {
        await api.especialidades.eliminar(esp.id);
        fetchEspecialidades();
      } catch (error) {
        alert("Error al eliminar especialidad: " + error.message);
      }
    }
  };

  const handleEdit = (esp) => {
    setEditing(esp.id);
    setFormData({ nombre: esp.nombre, descripcion: esp.descripcion || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.especialidades.actualizar(editing, formData);
      } else {
        await api.especialidades.registrar(formData);
      }
      await fetchEspecialidades();
      setShowModal(false);
      setEditing(null);
      setFormData({ nombre: '', descripcion: '' });
    } catch (error) {
      alert("Error al guardar especialidad: " + error.message);
    }
  };

  const actions = [
    { icon: <FaEdit />, label: '', className: 'edit', handler: handleEdit },
    { icon: <FaTrash />, label: '', className: 'delete', handler: handleDelete },
  ];

  return (
    <div>
      <div className="page-header">
        <h1><FaBook /> Especialidades</h1>
        <button className="btn-primary" onClick={() => { setEditing(null); setFormData({ nombre: '', descripcion: '' }); setShowModal(true); }}>
          <FaPlus /> Nueva Especialidad
        </button>
      </div>
      <Card>
        <Table columns={columns} data={especialidades} actions={actions} />
      </Card>

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>{editing ? 'Editar Especialidad' : 'Nueva Especialidad'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nombre</label>
                <input value={formData.nombre} onChange={e => setFormData({ ...formData, nombre: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Descripción</label>
                <input value={formData.descripcion} onChange={e => setFormData({ ...formData, descripcion: e.target.value })} />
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

export default Especialidades;