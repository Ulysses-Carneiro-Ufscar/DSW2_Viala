import { v4 as uuidv4 } from 'uuid';
import { getDatabase, saveDatabase } from './database.js';
import { CustomError, CustomErrorType } from '../utils/utils.js';

export async function retrieveReservations(userId) {
  const db = await getDatabase();
  if (!userId) return [];
  return db.reservations.filter((r) => r.userId === userId);
}

export async function createReservation(payload) {
  const {
    userId = null,
    tripId = null,
    dateISO = null,
    icon,
    titulo,
    assento = '-',
    origem,
    destino,
    dataHora,
    preco,
  } = payload || {};

  if (!userId || !titulo || !origem || !destino || !preco) {
    throw new CustomError(
      CustomErrorType.ValidationError,
      'Dados incompletos para registrar a reserva.'
    );
  }

  const db = await getDatabase();
  const assentoNormalizado =
    assento && assento !== '-' ? String(assento).padStart(2, '0') : '-';

  const novaReserva = {
    id: uuidv4(),
    userId,
    tripId,
    dateISO,
    icon: icon || 'directions_bus',
    titulo,
    assento: assentoNormalizado,
    origem,
    destino,
    dataHora: dataHora || '',
    preco,
    criadoEm: new Date().toISOString(),
  };

  db.reservations.unshift(novaReserva);
  await saveDatabase();
  return novaReserva;
}

export async function deleteReservation(id) {
  const db = await getDatabase();
  const idx = db.reservations.findIndex((r) => r.id === id);

  if (idx === -1) {
    throw new CustomError(CustomErrorType.NotFoundError, 'Reserva não encontrada.');
  }

  const [removida] = db.reservations.splice(idx, 1);
  await saveDatabase();
  return removida;
}
