exports.up = function (knex) {
    return knex.schema.createTable('permissions', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.string('resource', 50).notNullable();
        table.string('action', 50).notNullable();
        table.text('description');
        table.unique(['resource', 'action']);
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('permissions');
};
