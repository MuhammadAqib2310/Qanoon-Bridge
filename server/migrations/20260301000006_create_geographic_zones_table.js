exports.up = function (knex) {
    return knex.schema.createTable('geographic_zones', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.string('province', 50).notNullable();
        table.string('division', 100);
        table.string('district', 100).notNullable();
        table.string('city', 100).notNullable();
        table.decimal('latitude', 10, 7);
        table.decimal('longitude', 10, 7);
        table.unique(['province', 'district', 'city']);
        table.index('province');
        table.index('city');
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('geographic_zones');
};
