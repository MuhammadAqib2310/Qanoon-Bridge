require('dotenv').config();

const connection = {
    host:     process.env.DB_HOST,
    port:     parseInt(process.env.DB_PORT, 10) || 5432,
    database: process.env.DB_NAME     || 'postgres',
    user:     process.env.DB_USER     || 'postgres',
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
