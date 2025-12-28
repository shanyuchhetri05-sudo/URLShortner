/* This JavaScript code snippet is setting up a connection to a PostgreSQL database using the `pg`
package. Here's a breakdown of what the code is doing: */
import pkg from "pg";
const { Client } = pkg;

import "dotenv/config";

export const client = new Client({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

await client.connect();
console.log("PostgreSQL connected (Client)");




