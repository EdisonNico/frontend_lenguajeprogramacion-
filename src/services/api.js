const API_BASE_URL = 'http://localhost:8080/api';

const getHeaders = () => {
  const headers = {
    'Content-Type': 'application/json',
  };
  const token = localStorage.getItem('token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (response) => {
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `HTTP Error ${response.status}`);
  }
  
  // Si la respuesta no tiene contenido (ej. status 204 o texto plano como confirmaciones)
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return await response.json();
  }
  return await response.text();
};

const api = {
  // Autenticación
  auth: {
    login: async (dni, password) => {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dni, password }),
      });
      return handleResponse(res);
    },
    registrar: async (adminData) => {
      const res = await fetch(`${API_BASE_URL}/auth/registrar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(adminData),
      });
      return handleResponse(res);
    },
  },

  // Pacientes
  pacientes: {
    listar: async () => {
      const res = await fetch(`${API_BASE_URL}/pacientes`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    buscarPorDni: async (dni) => {
      const res = await fetch(`${API_BASE_URL}/pacientes/buscar/${dni}`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    registrar: async (paciente) => {
      const res = await fetch(`${API_BASE_URL}/pacientes/registrar`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(paciente),
      });
      return handleResponse(res);
    },
    actualizar: async (id, paciente) => {
      const res = await fetch(`${API_BASE_URL}/pacientes/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(paciente),
      });
      return handleResponse(res);
    },
    eliminar: async (id) => {
      const res = await fetch(`${API_BASE_URL}/pacientes/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
  },

  // Médicos
  medicos: {
    listar: async () => {
      const res = await fetch(`${API_BASE_URL}/medicos`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    buscarPorId: async (id) => {
      const res = await fetch(`${API_BASE_URL}/medicos/${id}`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    registrar: async (medico) => {
      const res = await fetch(`${API_BASE_URL}/medicos`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(medico),
      });
      return handleResponse(res);
    },
    actualizar: async (id, medico) => {
      const res = await fetch(`${API_BASE_URL}/medicos/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(medico),
      });
      return handleResponse(res);
    },
    eliminar: async (id) => {
      const res = await fetch(`${API_BASE_URL}/medicos/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
  },

  // Especialidades
  especialidades: {
    listar: async () => {
      const res = await fetch(`${API_BASE_URL}/especialidades`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    registrar: async (especialidad) => {
      const res = await fetch(`${API_BASE_URL}/especialidades`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(especialidad),
      });
      return handleResponse(res);
    },
    actualizar: async (id, especialidad) => {
      const res = await fetch(`${API_BASE_URL}/especialidades/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(especialidad),
      });
      return handleResponse(res);
    },
    eliminar: async (id) => {
      const res = await fetch(`${API_BASE_URL}/especialidades/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
  },

  // Consultorios
  consultorios: {
    listarDisponibles: async () => {
      const res = await fetch(`${API_BASE_URL}/consultorios/disponibles`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    listar: async () => {
      const res = await fetch(`${API_BASE_URL}/consultorios`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    registrar: async (consultorio) => {
      const res = await fetch(`${API_BASE_URL}/consultorios`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(consultorio),
      });
      return handleResponse(res);
    },
    actualizar: async (id, consultorio) => {
      const res = await fetch(`${API_BASE_URL}/consultorios/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(consultorio),
      });
      return handleResponse(res);
    },
    eliminar: async (id) => {
      const res = await fetch(`${API_BASE_URL}/consultorios/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
  },

  // Citas
  citas: {
    listar: async () => {
      const res = await fetch(`${API_BASE_URL}/citas`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    agendar: async (citaData) => {
      const res = await fetch(`${API_BASE_URL}/citas/agendar`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(citaData),
      });
      return handleResponse(res);
    },
    reprogramar: async (id, citaData) => {
      const res = await fetch(`${API_BASE_URL}/citas/${id}/reprogramar`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(citaData),
      });
      return handleResponse(res);
    },
    atender: async (id) => {
      const res = await fetch(`${API_BASE_URL}/citas/${id}/atender`, {
        method: 'PUT',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    cancelar: async (id) => {
      const res = await fetch(`${API_BASE_URL}/citas/${id}/cancelar`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
  },

  // Historial Médico
  historiales: {
    listar: async () => {
      const res = await fetch(`${API_BASE_URL}/historiales`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    listarPorPaciente: async (idPaciente) => {
      const res = await fetch(`${API_BASE_URL}/historiales/paciente/${idPaciente}`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    registrar: async (historialData) => {
      const res = await fetch(`${API_BASE_URL}/historiales`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(historialData),
      });
      return handleResponse(res);
    },
  },

  // Facturación y Pagos
  facturacion: {
    listar: async () => {
      const res = await fetch(`${API_BASE_URL}/facturacion`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    listarPendientes: async () => {
      const res = await fetch(`${API_BASE_URL}/facturacion/pendientes`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
    emitir: async (facturaData) => {
      const res = await fetch(`${API_BASE_URL}/facturacion/emitir`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(facturaData),
      });
      return handleResponse(res);
    },
    registrarPago: async (pagoData) => {
      const res = await fetch(`${API_BASE_URL}/facturacion/pagar`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(pagoData),
      });
      return handleResponse(res);
    },
    listarPagos: async () => {
      const res = await fetch(`${API_BASE_URL}/facturacion/pagos`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(res);
    },
  },
};

export default api;
