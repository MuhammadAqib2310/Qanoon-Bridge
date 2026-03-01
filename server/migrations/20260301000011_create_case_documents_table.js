exports.up = function (knex) {
    return knex.schema.createTable('case_documents', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('case_id').notNullable().references('id').inTable('cases').onDelete('CASCADE');
        table.uuid('tenant_id').notNullable().references('id').inTable('tenants');
        table.uuid('uploaded_by').notNullable().references('id').inTable('users');
        table.string('file_name', 255).notNullable();
        table.string('file_url', 500).notNullable();
        table.string('file_type', 50);
        table.integer('file_size');
        table.timestamp('created_at').defaultTo(knex.fn.now());
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('case_documents');
};
