exports.up = function (knex) {
    return knex.schema.createTable('lawyer_profiles', (table) => {
        table.uuid('user_id').primary().references('id').inTable('users').onDelete('CASCADE');
        table.uuid('tenant_id').notNullable().references('id').inTable('tenants');
        table.string('bar_license_no', 50);
        table.string('specialization', 100);
        table.integer('experience_years').defaultTo(0);
        table.text('bio');
        table.string('service_city', 100);
        table.string('service_district', 100);
        table.string('service_province', 50);
        table.decimal('office_latitude', 10, 7);
        table.decimal('office_longitude', 10, 7);
        table.integer('max_radius_km').defaultTo(50);
        table.string('verification_status', 20).defaultTo('pending').checkIn(['pending', 'verified', 'rejected']);
        table.uuid('verified_by').references('id').inTable('users');
        table.timestamp('verified_at');
        table.integer('cases_handled').defaultTo(0);
        table.decimal('rating', 3, 2).defaultTo(0.0);
        table.index('service_city');
        table.index('service_district');
        table.index('service_province');
    });
};

exports.down = function (knex) {
    return knex.schema.dropTableIfExists('lawyer_profiles');
};
