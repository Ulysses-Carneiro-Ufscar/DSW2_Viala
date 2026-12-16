import { v4 as uuidv4 } from 'uuid';

// Tokens de sessão mantidos em memória (são perdidos ao reiniciar o servidor).
// Cada token guarda o usuário e a localização informada pelo navegador no login.
const tokens = new Map();

function normalizarLocalizacao(localizacao) {
  const latitude = Number(localizacao?.latitude);
  const longitude = Number(localizacao?.longitude);

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    // Usuário negou a permissão ou o navegador não suporta a API de Geolocalização
    return { latitude: null, longitude: null, disponivel: false };
  }

  return { latitude, longitude, disponivel: true };
}

export function createToken(userId, localizacao) {
  const token = uuidv4();
  const dados = {
    token,
    userId,
    localizacao: normalizarLocalizacao(localizacao),
    criadoEm: new Date().toISOString(),
  };
  tokens.set(token, dados);
  return dados;
}

export function retrieveToken(token) {
  return tokens.get(token) || null;
}
