exports.up = function (knex) {
    return knex.schema.createTable('cases', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('tenant_id').notNullable().references('id').inTable('tenants').onDelete('CASCADE');
        table.uuid('submitted_by').notNullable().references('id').inTable('users');
        table.uuid('assigned_lawyer').references('id').inTable('users');
        table.string('title', 255).notNullable();
        table.text('description').notNullable();
        table.string('category', 50).notNullable();
        table.string('sub_category', 50);
        table.string('priority', 20).defaultTo('medium').checkIn(['low', 'medium', 'high', 'critical']);
        table.string('status', 30).defaultTo('submitted').checkIn([
            'submitted',
            'under_review',
            'validated',
            'assigned',
            'in_progress',
            'aggregated',
            'resolved',
            'closed',
            'rejected',
        ]);
        table.string('location_city', 100);
        table.string('location_district', 100);
        table.string('location_province', 50);
        table.uuid('aggregation_id').references('id').inTable('case_aggregations');
        table.jsonb('meta').defaultTo('{}');
        table.timestamp('submitted_at').defaultTo(knex.fn.now());
        table.timestamp('resolved_at');
        table.timestamp('updated_at').defaultTo(knex.fn.now());
        table.index('tenant_id');
        table.index('status');
        table.index('category');
        table.index('assigned_lawyer');
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('cases');
};
