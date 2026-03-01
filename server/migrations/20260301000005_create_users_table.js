exports.up = function (knex) {
    return knex.schema.createTable('users', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('tenant_id').notNullable().references('id').inTable('tenants').onDelete('CASCADE');
        table.string('email', 255).notNullable();
        table.string('password_hash', 255).notNullable();
        table.string('full_name', 100).notNullable();
        table.string('phone', 20);
        table.string('cnic', 15);
        table.string('avatar_url', 500);
        table.uuid('role_id').notNullable().references('id').inTable('roles');
        table.boolean('is_verified').defaultTo(false);
        table.boolean('is_active').defaultTo(true);
        table.timestamp('last_login');
        table.timestamp('created_at').defaultTo(knex.fn.now());
        table.timestamp('updated_at').defaultTo(knex.fn.now());
        table.unique(['tenant_id', 'email']);
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('users');
};
