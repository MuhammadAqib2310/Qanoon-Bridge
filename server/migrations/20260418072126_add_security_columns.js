/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.alterTable('users', function(table) {
        table.integer('failed_login_attempts').defaultTo(0);
        table.timestamp('account_locked_until').nullable();
        table.timestamp('email_verified_at').nullable();
        table.string('email_verification_token').nullable();
        table.timestamp('password_reset_token_expires').nullable();
        table.string('password_reset_token').nullable();
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.alterTable('users', function(table) {
        table.dropColumn('failed_login_attempts');
        table.dropColumn('account_locked_until');
        table.dropColumn('email_verified_at');
        table.dropColumn('email_verification_token');
        table.dropColumn('password_reset_token_expires');
        table.dropColumn('password_reset_token');
    });
};
