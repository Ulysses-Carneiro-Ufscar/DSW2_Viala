import express from 'express';
import {
  createReservation,
  deleteReservation,
  retrieveReservations,
} from '../persistence/reservationPersistence.js';
import { handleRouterError } from '../utils/utils.js';

const router = express.Router();

// Lista reservas (filtradas por ?userId=... quando autenticado)
router.get('/', async (req, res) => {
  try {
    const reservas = await retrieveReservations(req.query.userId || null);
    return res.json(reservas);
  } catch (err) {
    return handleRouterError(res, err, 'Erro ao listar reservas.');
  }
});

// Cria nova reserva
router.post('/', async (req, res) => {
  try {
    const novaReserva = await createReservation(req.body);
    return res.status(201).json(novaReserva);
  } catch (err) {
    return handleRouterError(res, err, 'Erro ao criar reserva.');
  }
});

// Cancela reserva pelo ID
router.delete('/:id', async (req, res) => {
  try {
    const removida = await deleteReservation(req.params.id);
    return res.json({ mensagem: 'Reserva cancelada com sucesso.', reserva: removida });
  } catch (err) {
    return handleRouterError(res, err, 'Erro ao cancelar reserva.');
  }
});

export default router;
