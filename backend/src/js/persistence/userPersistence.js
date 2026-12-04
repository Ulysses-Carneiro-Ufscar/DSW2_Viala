import { v4 as uuidv4 } from 'uuid';
import { getDatabase, saveDatabase } from './database.js';
import { CustomError, CustomErrorType } from '../utils/utils.js';

function sanitizeUser(user) {
  if (!user) return null;
  const { senha, ...safeUser } = user;
  return safeUser;
}

export async function retrieveUserByEmail(email) {
  const db = await getDatabase();
  const emailLimpo = (email || '').trim().toLowerCase();
  return db.users.find((u) => u.email === emailLimpo) || null;
}

export async function createUser({ nome, cpf, email, senha }) {
  const emailLimpo = (email || '').trim().toLowerCase();
  const nomeLimpo = (nome || '').trim();
  const cpfLimpo = (cpf || '').trim();

  if (!nomeLimpo || !cpfLimpo || !emailLimpo || !senha) {
    throw new CustomError(
      CustomErrorType.ValidationError,
      'Preencha nome, CPF, e-mail e senha para criar sua conta.'
    );
  }

  const existente = await retrieveUserByEmail(emailLimpo);
  if (existente) {
    throw new CustomError(
      CustomErrorType.ConflictError,
      'Já existe uma conta cadastrada com este e-mail.'
    );
  }

  const db = await getDatabase();
  const novoUsuario = {
    id: uuidv4(),
    nome: nomeLimpo,
    cpf: cpfLimpo,
    email: emailLimpo,
    senha: String(senha),
  };

  db.users.push(novoUsuario);
  await saveDatabase();
  return sanitizeUser(novoUsuario);
}

export async function authenticateUser({ email, senha }) {
  const emailLimpo = (email || '').trim().toLowerCase();

  if (!emailLimpo || !senha) {
    throw new CustomError(
      CustomErrorType.ValidationError,
      'Informe e-mail e senha para entrar.'
    );
  }

  const conta = await retrieveUserByEmail(emailLimpo);
  if (!conta) {
    throw new CustomError(
      CustomErrorType.NotFoundError,
      'Conta não encontrada. Cadastre-se primeiro para continuar.'
    );
  }

  if (conta.senha !== String(senha)) {
    throw new CustomError(
      CustomErrorType.UnauthorizedError,
      'E-mail ou senha incorretos.'
    );
  }

  return sanitizeUser(conta);
}
