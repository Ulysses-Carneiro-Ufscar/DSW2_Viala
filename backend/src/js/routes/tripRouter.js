import express from 'express';
import { retrieveCities, retrieveTrips } from '../persistence/tripPersistence.js';
import { handleRouterError } from '../utils/utils.js';

const router = express.Router();

// Retorna lista de cidades e modalidades disponíveis
router.get('/cities', async (_req, res) => {
  try {
    const dados = await retrieveCities();
    return res.json(dados);
  } catch (err) {
    return handleRouterError(res, err, 'Erro ao carregar cidades.');
  }
});

// Busca viagens por origem e destino (?origin=...&destination=...)
router.get('/', async (req, res) => {
  try {
    const { origin, destination } = req.query;
    const viagens = await retrieveTrips({ origin, destination });
    return res.json(viagens);
  } catch (err) {
    return handleRouterError(res, err, 'Erro ao buscar viagens.');
  }
});

export default router;
