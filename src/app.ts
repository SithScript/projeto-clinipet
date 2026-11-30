import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger.js';
import { errorHandler, notFoundHandler } from './errors/errorHandler.js';
import consultaRoutes from './routes/consultaRoutes.js';
import especialidadeRoutes from './routes/especialidadeRoutes.js';
import especieRoutes from './routes/especieRoutes.js';
import petRoutes from './routes/petRoutes.js';
import racaRoutes from './routes/racaRoutes.js';
import relatorioRoutes from './routes/relatorioRoutes.js';
import tutorRoutes from './routes/tutorRoutes.js';
import veterinarioRoutes from './routes/veterinarioRoutes.js';

export const app = express();

app.use(cors());
app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/especialidades', especialidadeRoutes);
app.use('/veterinarios', veterinarioRoutes);
app.use('/especies', especieRoutes);
app.use('/racas', racaRoutes);
app.use('/tutores', tutorRoutes);
app.use('/pets', petRoutes);
app.use('/consultas', consultaRoutes);
app.use('/relatorios', relatorioRoutes);

// Front-end (opcional): se frontend/index.html existir, é servido na mesma porta; senão, / abre a documentação
const frontendDir = path.resolve(import.meta.dirname, '../frontend');
if (fs.existsSync(path.join(frontendDir, 'index.html'))) {
  app.use(express.static(frontendDir));
} else {
  app.get('/', (_req, res) => {
    res.redirect('/api-docs');
  });
}

app.use(notFoundHandler);
app.use(errorHandler);
