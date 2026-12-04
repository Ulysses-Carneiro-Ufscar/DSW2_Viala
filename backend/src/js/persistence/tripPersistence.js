import {
  CIDADES_SUDESTE,
  MODALIDADES,
  obterViagensPorRota,
} from './catalogoViagens.js';

export async function retrieveCities() {
  return {
    cidades: CIDADES_SUDESTE,
    modalidades: MODALIDADES,
  };
}

export async function retrieveTrips({ origin, destination }) {
  return obterViagensPorRota(origin, destination);
}
