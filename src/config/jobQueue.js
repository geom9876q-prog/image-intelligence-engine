const { PgBoss } = require("pg-boss");
require("dotenv").config();

const connectionString =
    `postgres://${encodeURIComponent(process.env.POSTGRES_USER)}:` +
    `${encodeURIComponent(process.env.POSTGRES_PASSWORD)}@` +
    `${process.env.POSTGRES_HOST || "127.0.0.1"}:` +
    `${process.env.POSTGRES_PORT}/` +
    `${process.env.POSTGRES_DB}`;

const boss = new PgBoss({ connectionString });

module.exports = boss;
