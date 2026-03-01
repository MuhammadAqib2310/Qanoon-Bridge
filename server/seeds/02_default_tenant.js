exports.seed = async function (knex) {
    // Delete existing entries
    await knex('tenants').del();

    // Insert default tenant
    await knex('tenants').insert([
        {
            name: 'QanoonBridge Default',
            slug: 'default',
            plan: 'premium',
            status: 'active',
            settings: JSON.stringify({
                max_users: 1000,
                max_cases: 10000,
                features: ['geofencing', 'analytics', 'aggregation'],
            }),
        },
    ]);
};
