import express from 'express';
import {
  authenticateUser,
  createUser,
  retrieveUserByEmail,
} from '../persistence/userPersistence.js';
import { createToken } from '../persistence/tokenPersistence.js';
import { handleRouterError } from '../utils/utils.js';

const router = express.Router();

// Consulta usuário por e-mail (?email=...)
router.get('/', async (req, res) => {
  try {
    const conta = await retrieveUserByEmail(req.query.email);
    if (!conta) {
      return res.status(404).json({ erro: 'Usuário não encontrado.' });
    }
    const { senha, ...safeUser } = conta;
    return res.json(safeUser);
  } catch (err) {
    return handleRouterError(res, err, 'Erro ao consultar usuário.');
  }
});

// Cadastra novo usuário (já devolve um token com a localização, como no login)
router.post('/', async (req, res) => {
  try {
    const novoUsuario = await createUser(req.body);
    const sessao = createToken(novoUsuario.id, req.body.localizacao);
    return res.status(201).json({
      ...novoUsuario,
      token: sessao.token,
      localizacao: sessao.localizacao,
    });
  } catch (err) {
    return handleRouterError(res, err, 'Erro ao cadastrar usuário.');
  }
});

// Autentica usuário por e-mail e senha e devolve um token com a localização
// enviada pelo navegador (body: { email, senha, localizacao: { latitude, longitude } })
router.post('/login', async (req, res) => {
  try {
    const usuario = await authenticateUser(req.body);
    const sessao = createToken(usuario.id, req.body.localizacao);
    return res.json({
      ...usuario,
      token: sessao.token,
      localizacao: sessao.localizacao,
    });
  } catch (err) {
    return handleRouterError(res, err, 'Erro ao realizar login.');
  }
});

export default router;
