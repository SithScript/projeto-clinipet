import fs from 'node:fs';
import path from 'node:path';

/**
 * Recria o banco a partir dos scripts da pasta /database (DDL -> DML -> views).
 *  - DB_DRIVER=sqlite (padrão): apaga e recria o arquivo local data/clinipet.db.
 *  - DB_DRIVER=mysql: executa os scripts no servidor MySQL configurado.
 */
if (process.env.DB_DRIVER === 'mysql') {
  const { createConnection } = await import('mysql2/promise');
  const connection = await createConnection({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASSWORD ?? '',
    multipleStatements: true,
  });
  const dir = path.resolve(import.meta.dirname, '../database');
  try {
    for (const file of ['1_ddl.sql', '2_dml.sql', '4_Consultas_avancadas.sql']) {
      await connection.query(fs.readFileSync(path.join(dir, file), 'utf8'));
      console.log(`OK ${file}`);
    }
    console.log('Banco clinipet (MySQL) pronto.');
  } finally {
    await connection.end();
  }
} else {
  const { openSqlite, resolveDbFile } = await import('../src/config/sqlite.js');
  const file = resolveDbFile();
  if (file !== ':memory:') {
    for (const suffix of ['', '-wal', '-shm']) fs.rmSync(file + suffix, { force: true });
  }
  openSqlite(file);
  console.log(`Banco clinipet (SQLite local) recriado em ${file}`);
}
