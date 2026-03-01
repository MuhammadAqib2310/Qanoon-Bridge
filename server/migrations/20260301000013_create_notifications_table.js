exports.up = function (knex) {
    return knex.schema.createTable('notifications', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('tenant_id').notNullable().references('id').inTable('tenants');
        table.uuid('user_id').notNullable().references('id').inTable('users');
        table.string('title', 255).notNullable();
        table.text('message').notNullable();
        table.string('type', 30).defaultTo('info');
        table.boolean('is_read').defaultTo(false);
        table.string('link', 500);
        table.timestamp('created_at').defaultTo(knex.fn.now());
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('notifications');
};
