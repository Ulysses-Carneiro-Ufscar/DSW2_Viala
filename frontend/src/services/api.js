const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new ApiError(data?.erro || `Erro na requisição (${response.status}).`, response.status);
  }

  return data;
}

export function listarCidades() {
  return request('/trips/cities');
}

export function buscarViagens({ origin, destination }) {
  const params = new URLSearchParams();
  if (origin) params.set('origin', origin);
  if (destination) params.set('destination', destination);
  return request(`/trips?${params.toString()}`);
}

export function cadastrarUsuario(dados) {
  return request('/users', {
    method: 'POST',
    body: JSON.stringify(dados),
  });
}

export function autenticarUsuario(dados) {
  return request('/users/login', {
    method: 'POST',
    body: JSON.stringify(dados),
  });
}

export function listarReservas(userId) {
  const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
  return request(`/reservations${query}`);
}

export function criarReserva(dados) {
  return request('/reservations', {
    method: 'POST',
    body: JSON.stringify(dados),
  });
}

export function cancelarReserva(id) {
  return request(`/reservations/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
