exports.up = function (knex) {
    return knex.schema.createTable('case_comments', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('case_id').notNullable().references('id').inTable('cases').onDelete('CASCADE');
        table.uuid('tenant_id').notNullable().references('id').inTable('tenants');
        table.uuid('author_id').notNullable().references('id').inTable('users');
        table.text('content').notNullable();
        table.boolean('is_internal').defaultTo(false);
        table.timestamp('created_at').defaultTo(knex.fn.now());
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('case_comments');
};
