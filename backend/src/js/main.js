import express from 'express';
import cors from 'cors';

import userRouter from './routes/userRouter.js';
import tripRouter from './routes/tripRouter.js';
import reservationRouter from './routes/reservationRouter.js';
import { getDatabase } from './persistence/database.js';

const app = express();
const port = process.env.PORT || 5000;

app.use(cors()); // Em desenvolvimento; em produção restringir origens permitidas
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'viala-backend' });
});

app.use('/users', userRouter);
app.use('/trips', tripRouter);
app.use('/reservations', reservationRouter);

await getDatabase();

app.listen(port, () => {
  console.log(`Vialá backend escutando na porta ${port}`);
});
