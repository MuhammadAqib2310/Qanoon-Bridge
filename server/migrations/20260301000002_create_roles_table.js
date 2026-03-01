exports.up = function (knex) {
    return knex.schema.createTable('roles', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('tenant_id').references('id').inTable('tenants').onDelete('CASCADE');
        table.string('name', 50).notNullable();
        table.string('display_name', 100).notNullable();
        table.text('description');
        table.boolean('is_system').defaultTo(false);
        table.timestamp('created_at').defaultTo(knex.fn.now());
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('roles');
};
