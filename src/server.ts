import { app } from './app.js';
import { driver } from './config/database.js';
import { resolveDbFile } from './config/sqlite.js';

const port = Number(process.env.PORT ?? 3002);

app.listen(port, () => {
  console.log(`CliniPet rodando em http://localhost:${port}`);
  console.log(`Documentação (Swagger): http://localhost:${port}/api-docs`);
  console.log(driver === 'mysql' ? 'Banco de dados: MySQL' : `Banco de dados: SQLite local (${resolveDbFile()})`);
});
