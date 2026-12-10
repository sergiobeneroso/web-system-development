import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

// Abre el fichero de la base de datos (lo crea si no existe). SQLite viene incluido en Node.
const db = new DatabaseSync(process.env.DB_FILE);

// SQLite no comprueba las claves foráneas salvo que se active
db.exec('PRAGMA foreign_keys = ON');

// Fichero de inicialización: crea las tablas
db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));

export default db;
