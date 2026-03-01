exports.up = function (knex) {
    return knex.schema.createTable('case_aggregations', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('tenant_id').notNullable().references('id').inTable('tenants');
        table.string('title', 255).notNullable();
        table.string('category', 50).notNullable();
        table.text('description');
        table.string('status', 30).defaultTo('open').checkIn(['open', 'active', 'filed', 'closed']);
        table.integer('case_count').defaultTo(0);
        table.uuid('lead_lawyer').references('id').inTable('users');
        table.timestamp('created_at').defaultTo(knex.fn.now());
        table.timestamp('updated_at').defaultTo(knex.fn.now());
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('case_aggregations');
};
