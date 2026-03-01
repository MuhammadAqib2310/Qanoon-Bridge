exports.up = function (knex) {
    return knex.schema.createTable('audit_logs', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('tenant_id').references('id').inTable('tenants');
        table.uuid('user_id').references('id').inTable('users');
        table.string('action', 100).notNullable();
        table.string('resource_type', 50);
        table.uuid('resource_id');
        table.jsonb('old_values');
        table.jsonb('new_values');
        table.string('ip_address', 45);
        table.text('user_agent');
        table.timestamp('created_at').defaultTo(knex.fn.now());
        table.index('tenant_id');
        table.index('action');
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('audit_logs');
};
