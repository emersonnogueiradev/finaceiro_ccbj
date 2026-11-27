import { createPool } from "mysql2/promise";

// Este arquivo deve ser utilizado apenas no servidor ou em scripts Node.js.
if (typeof window !== "undefined") {
  throw new Error("A conexão com o banco só pode ser usada no servidor.");
}

for (const chave of ["DB_HOST", "DB_PORT", "DB_NAME", "DB_USER", "DB_PASSWORD"]) {
  if (process.env[chave] === undefined) {
    throw new Error(`Variável de ambiente ausente: ${chave}`);
  }
}

export const conexaoBanco = createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  connectionLimit: 5,
  connectTimeout: 5000,
});
