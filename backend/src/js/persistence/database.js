import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CustomError, CustomErrorType } from '../utils/utils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.resolve(__dirname, '../../data/database.json');

const INITIAL_DATA = {
  users: [],
  reservations: [],
};

let cache = null;
let writeQueue = Promise.resolve();

async function ensureDatabaseLoaded() {
  if (cache) return cache;

  try {
    const raw = await fs.readFile(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    cache = {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      reservations: Array.isArray(parsed.reservations) ? parsed.reservations : [],
    };
    return cache;
  } catch (err) {
    if (err.code === 'ENOENT') {
      cache = structuredClone(INITIAL_DATA);
      await saveDatabase();
      return cache;
    }
    throw new CustomError(
      CustomErrorType.DatabaseError,
      'Erro ao carregar o banco de dados JSON.',
      err
    );
  }
}

export async function getDatabase() {
  return ensureDatabaseLoaded();
}

export async function saveDatabase() {
  if (!cache) return;
  const snapshot = JSON.stringify(cache, null, 2);

  writeQueue = writeQueue.then(async () => {
    try {
      await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
      await fs.writeFile(DB_PATH, snapshot, 'utf-8');
    } catch (err) {
      throw new CustomError(
        CustomErrorType.DatabaseError,
        'Erro ao salvar o banco de dados JSON.',
        err
      );
    }
  });

  return writeQueue;
}
