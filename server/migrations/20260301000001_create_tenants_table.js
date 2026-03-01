exports.up = function (knex) {
    return knex.schema.createTable('tenants', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.string('name', 100).notNullable();
        table.string('slug', 50).notNullable().unique();
        table.string('domain', 255);
        table.string('plan', 20).defaultTo('free').checkIn(['free', 'basic', 'premium']);
        table.string('status', 20).defaultTo('active').checkIn(['active', 'suspended', 'trial']);
        table.jsonb('settings').defaultTo('{}');
        table.timestamp('created_at').defaultTo(knex.fn.now());
        table.timestamp('updated_at').defaultTo(knex.fn.now());
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('tenants');
};
