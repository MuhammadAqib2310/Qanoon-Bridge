const db = require('./src/config/db');

async function cleanupDemoData() {
    console.log('🧹 Cleaning up demo data...');

    try {
        // Delete all demo users (keep only essential system data)
        console.log('Removing demo users...');
        await db('case_comments').del();
        await db('case_documents').del();
        await db('cases').del();
        await db('lawyer_service_areas').del();
        await db('lawyer_profiles').del();
        await db('notifications').del();
        await db('audit_logs').del();
        
        // Remove all users except system roles
        await db('users').del();
        
        console.log('✅ Demo data cleaned successfully!');
        
        // Show remaining essential data
        const roles = await db('roles').select('*');
        const permissions = await db('permissions').select('*');
        const zones = await db('geographic_zones').count('* as count').first();
        
        console.log('\n📊 Remaining system data:');
        console.log(`- Roles: ${roles.length}`);
        console.log(`- Permissions: ${permissions.length}`);
        console.log(`- Geographic zones: ${zones.count}`);
        console.log('\n✅ System is now clean and ready for production users!');
        
    } catch (error) {
        console.error('❌ Cleanup failed:', error.message);
    } finally {
        await db.destroy();
    }
}

cleanupDemoData();