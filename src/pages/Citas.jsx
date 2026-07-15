import React, { useState, useEffect } from 'react';
import Table from '../components/Table';
import Card from '../components/Card';
import { FaEdit, FaTrash, FaPlus, FaCheck, FaCalendarAlt } from 'react-icons/fa';
import api from '../services/api';

const Citas = () => {
  const [citas, setCitas] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [consultorios, setConsultorios] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    pacienteId: '',
    medicoId: '',
    especialidadId: '',
    consultorioId: '',
    fecha: '',
    hora: ''
  });

  useEffect(() => {
    fetchCitas();
    loadDropdownData();
  }, []);

  const fetchCitas = async () => {
    try {
      const data = await api.citas.listar();
      setCitas(data || []);
    } catch (error) {
      console.error("Error al cargar citas:", error);
    }
  };

  const loadDropdownData = async () => {
    try {
      const pts = await api.pacientes.listar();
      setPacientes(pts || []);

      const mds = await api.medicos.listar();
      setMedicos(mds || []);

      const esps = await api.especialidades.listar();
      setEspecialidades(esps || []);

      const cons = await api.consultorios.listarDisponibles();
      setConsultorios(cons || []);
    } catch (error) {
      console.error("Error al cargar datos auxiliares para citas:", error);
    }
  };

  const getEstadoLabel = (estadoNum) => {
    switch (estadoNum) {
      case 1: return 'Programada';
      case 2: return 'Atendida';
      case 3: return 'Cancelada';
      case 4: return 'Reprogramada';
      default: return 'Desconocido';
    }
  };

  const getEstadoClass = (estadoNum) => {
    switch (estadoNum) {
      case 1: return 'status-programada';
      case 2: return 'status-atendida';
      case 3: return 'status-cancelada';
      case 4: return 'status-pendiente';
      default: return '';
    }
  };

  const handleDelete = async (cita) => {
    if (confirm(`¿Cancelar la cita del paciente ${cita.pacienteNombre}?`)) {
      try {
        await api.citas.cancelar(cita.id);
        fetchCitas();
      } catch (error) {
        alert("Error al cancelar cita: " + error.message);
      }
    }
  };

  const handleAtender = async (cita) => {
    if (confirm(`¿Marcar la cita como atendida?`)) {
      try {
        await api.citas.atender(cita.id);
        fetchCitas();
      } catch (error) {
        alert("Error al marcar cita como atendida: " + error.message);
      }
    }
  };

  const handleEdit = (cita) => {
    setEditing(cita.id);
    setFormData({
      pacienteId: cita.paciente ? cita.paciente.id : '',
      medicoId: cita.medico ? cita.medico.id : '',
      especialidadId: cita.especialidad ? cita.especialidad.id : '',
      consultorioId: cita.consultorio ? cita.consultorio.id : '',
      fecha: cita.fecha || '',
      hora: cita.hora ? cita.hora.substring(0, 5) : ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formattedHora = formData.hora.length === 5 ? `${formData.hora}:00` : formData.hora;

    const payload = {
      idPaciente: parseInt(formData.pacienteId),
      idMedico: parseInt(formData.medicoId),
      idConsultorio: parseInt(formData.consultorioId),
      idEspecialidad: parseInt(formData.especialidadId),
      fecha: formData.fecha,
      hora: formattedHora
    };

    try {
      if (editing) {
        await api.citas.reprogramar(editing, payload);
      } else {
        await api.citas.agendar(payload);
      }
      await fetchCitas();
      setShowModal(false);
      setEditing(null);
      setFormData({ pacienteId: '', medicoId: '', especialidadId: '', consultorioId: '', fecha: '', hora: '' });
    } catch (error) {
      alert("Error al programar la cita: " + error.message);
    }
  };

  const columns = [
    { label: 'ID', key: 'id' },
    { label: 'Paciente', key: 'pacienteNombre' },
    { label: 'Médico', key: 'medicoNombre' },
    { label: 'Especialidad', key: 'especialidadNombre' },
    { label: 'Consultorio', key: 'consultorioId' },
    { label: 'Fecha', key: 'fecha' },
    { label: 'Hora', key: 'hora' },
    {
      label: 'Estado',
      key: 'estadoLabel',
      render: (row) => (
        <span className={`status-badge ${getEstadoClass(row.estado)}`}>
          {row.estadoLabel}
        </span>
      )
    },
  ];

  const actions = [
    {
      icon: <FaCheck />,
      label: 'Atender',
      className: 'view',
      handler: (c) => c.estado === 1 && handleAtender(c)
    },
    { icon: <FaEdit />, label: 'Editar', className: 'edit', handler: handleEdit },
    {
      icon: <FaTrash />,
      label: 'Cancelar',
      className: 'delete',
      handler: (c) => c.estado === 1 && handleDelete(c)
    },
  ];

  const tableData = citas.map(c => ({
    id: c.id,
    estado: c.estado,
    pacienteNombre: c.paciente ? c.paciente.nombre : 'N/A',
    medicoNombre: c.medico ? c.medico.nombre : 'N/A',
    especialidadNombre: c.especialidad ? c.especialidad.nombre : 'N/A',
    consultorioId: c.consultorio ? c.consultorio.id : 'N/A',
    fecha: c.fecha,
    hora: c.hora,
    estadoLabel: getEstadoLabel(c.estado)
  }));

  return (
    <div>
      <div className="page-header">
        <h1><FaCalendarAlt /> Citas</h1>
        <button className="btn-primary" onClick={() => { setEditing(null); setFormData({ pacienteId: '', medicoId: '', especialidadId: '', consultorioId: '', fecha: '', hora: '' }); setShowModal(true); }}>
          <FaPlus /> Nueva Cita
        </button>
      </div>
      <Card>
        {tableData.length === 0 ? (
          <div className="no-results">No se encontraron citas</div>
        ) : (
          <Table columns={columns} data={tableData} actions={actions} />
        )}
      </Card>

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>{editing ? 'Reprogramar Cita' : 'Nueva Cita'}</h2>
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
                <label>Médico</label>
                <select value={formData.medicoId} onChange={e => setFormData({ ...formData, medicoId: e.target.value })} required>
                  <option value="">Seleccione</option>
                  {medicos.map(m => (
                    <option key={m.id} value={m.id}>{m.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Especialidad</label>
                <select value={formData.especialidadId} onChange={e => setFormData({ ...formData, especialidadId: e.target.value })} required>
                  <option value="">Seleccione</option>
                  {especialidades.map(esp => (
                    <option key={esp.id} value={esp.id}>{esp.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Consultorio</label>
                <select value={formData.consultorioId} onChange={e => setFormData({ ...formData, consultorioId: e.target.value })} required>
                  <option value="">Seleccione</option>
                  {consultorios.map(con => (
                    <option key={con.id} value={con.id}>Sala {con.id} (Piso {con.piso || 'N/A'})</option>
                  ))}
                  {editing && formData.consultorioId && !consultorios.find(c => c.id === parseInt(formData.consultorioId)) && (
                    <option value={formData.consultorioId}>Sala {formData.consultorioId}</option>
                  )}
                </select>
              </div>
              <div className="form-group">
                <label>Fecha</label>
                <input type="date" value={formData.fecha} onChange={e => setFormData({ ...formData, fecha: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Hora</label>
                <input type="time" value={formData.hora} onChange={e => setFormData({ ...formData, hora: e.target.value })} required />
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

export default Citas;