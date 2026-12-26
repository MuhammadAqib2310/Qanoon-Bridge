require('dotenv').config();

const connection = process.env.DATABASE_URL || {
    host:     process.env.DB_HOST,
    port:     parseInt(process.env.DB_PORT, 10) || 5432,
    database: process.env.DB_NAME     || 'neondb',
    user:     process.env.DB_USER     || 'neondb_owner',
    password: process.env.DB_PASSWORD,
    ssl:      { rejectUnauthorized: false },
};

module.exports = {
    development: {
        client: 'pg',
        connection,
        migrations: {
            directory: './migrations',
            tableName:  'knex_migrations',
        },
        seeds: {
            directory: './seeds',
        },
        pool: { min: 2, max: 10 },
    },

    production: {
        client: 'pg',
        connection,
        migrations: {
            directory: './migrations',
            tableName:  'knex_migrations',
        },
        seeds: {
            directory: './seeds',
        },
        pool: { min: 2, max: 20 },
    },
};
