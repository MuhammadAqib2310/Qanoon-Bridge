exports.seed = async function (knex) {
    // Delete existing entries
    await knex('role_permissions').del();
    await knex('permissions').del();
    await knex('roles').del();

    // Insert permissions
    const permissions = [
        // Case permissions
        { resource: 'case', action: 'create', description: 'Create a new case' },
        { resource: 'case', action: 'read', description: 'View case details' },
        { resource: 'case', action: 'update', description: 'Update case information' },
        { resource: 'case', action: 'delete', description: 'Delete a case' },
        { resource: 'case', action: 'assign', description: 'Assign lawyer to case' },
        { resource: 'case', action: 'aggregate', description: 'Aggregate similar cases' },
        
        // User permissions
        { resource: 'user', action: 'create', description: 'Create a new user' },
        { resource: 'user', action: 'read', description: 'View user details' },
        { resource: 'user', action: 'update', description: 'Update user information' },
        { resource: 'user', action: 'delete', description: 'Delete a user' },
        { resource: 'user', action: 'verify', description: 'Verify lawyer accounts' },
        
        // Tenant permissions
        { resource: 'tenant', action: 'create', description: 'Create a new tenant' },
        { resource: 'tenant', action: 'read', description: 'View tenant details' },
        { resource: 'tenant', action: 'update', description: 'Update tenant information' },
        { resource: 'tenant', action: 'delete', description: 'Delete a tenant' },
        
        // Analytics permissions
        { resource: 'analytics', action: 'read', description: 'View analytics and reports' },
        
        // Document permissions
        { resource: 'document', action: 'upload', description: 'Upload documents' },
        { resource: 'document', action: 'read', description: 'View documents' },
        { resource: 'document', action: 'delete', description: 'Delete documents' },
    ];

    const insertedPermissions = await knex('permissions').insert(permissions).returning('*');

    // Insert roles (global roles with tenant_id = null)
    const roles = [
        { name: 'super_admin', display_name: 'Super Admin', description: 'Platform owner with full access', is_system: true },
        { name: 'admin', display_name: 'Admin', description: 'Tenant administrator', is_system: true },
        { name: 'lawyer', display_name: 'Lawyer', description: 'Verified legal professional', is_system: true },
        { name: 'citizen', display_name: 'Citizen', description: 'End user / case submitter', is_system: true },
    ];

    const insertedRoles = await knex('roles').insert(roles).returning('*');

    // Map permissions to roles
    const permissionMap = {};
    insertedPermissions.forEach((p) => {
        permissionMap[`${p.resource}.${p.action}`] = p.id;
    });

    const roleMap = {};
    insertedRoles.forEach((r) => {
        roleMap[r.name] = r.id;
    });

    // Define role-permission mappings
    const rolePermissions = [];

    // Super Admin - all permissions
    Object.values(permissionMap).forEach((permId) => {
        rolePermissions.push({ role_id: roleMap.super_admin, permission_id: permId });
    });

    // Admin - tenant-level management
    [
        'case.read', 'case.update', 'case.assign', 'case.aggregate',
        'user.read', 'user.update', 'user.verify',
        'analytics.read',
        'document.upload', 'document.read', 'document.delete',
    ].forEach((perm) => {
        if (permissionMap[perm]) {
            rolePermissions.push({ role_id: roleMap.admin, permission_id: permissionMap[perm] });
        }
    });

    // Lawyer - case management
    [
        'case.read', 'case.update',
        'document.upload', 'document.read',
    ].forEach((perm) => {
        if (permissionMap[perm]) {
            rolePermissions.push({ role_id: roleMap.lawyer, permission_id: permissionMap[perm] });
        }
    });

    // Citizen - basic case operations
    [
        'case.create', 'case.read',
        'document.upload', 'document.read',
    ].forEach((perm) => {
        if (permissionMap[perm]) {
            rolePermissions.push({ role_id: roleMap.citizen, permission_id: permissionMap[perm] });
        }
    });

    // Insert role-permission mappings
    await knex('role_permissions').insert(rolePermissions);
};
