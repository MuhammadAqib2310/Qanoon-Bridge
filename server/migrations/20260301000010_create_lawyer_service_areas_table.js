exports.up = function (knex) {
    return knex.schema.createTable('lawyer_service_areas', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('lawyer_id').notNullable().references('user_id').inTable('lawyer_profiles').onDelete('CASCADE');
        table.uuid('tenant_id').notNullable().references('id').inTable('tenants');
        table.string('city', 100).notNullable();
        table.string('district', 100);
        table.string('province', 50).notNullable();
        table.boolean('is_primary').defaultTo(false);
        table.timestamp('created_at').defaultTo(knex.fn.now());
        table.index('city');
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('lawyer_service_areas');
};
