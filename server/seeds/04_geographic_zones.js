exports.seed = async function (knex) {
    // Delete existing entries
    await knex('geographic_zones').del();

    // Sample geographic zones for Pakistan (major cities)
    const zones = [
        // Punjab
        { province: 'Punjab', division: 'Lahore', district: 'Lahore', city: 'Lahore', latitude: 31.5204, longitude: 74.3587 },
        { province: 'Punjab', division: 'Rawalpindi', district: 'Rawalpindi', city: 'Rawalpindi', latitude: 33.5651, longitude: 73.0169 },
        { province: 'Punjab', division: 'Faisalabad', district: 'Faisalabad', city: 'Faisalabad', latitude: 31.4504, longitude: 73.1350 },
        { province: 'Punjab', division: 'Multan', district: 'Multan', city: 'Multan', latitude: 30.1575, longitude: 71.5249 },
        { province: 'Punjab', division: 'Gujranwala', district: 'Gujranwala', city: 'Gujranwala', latitude: 32.1877, longitude: 74.1945 },
        { province: 'Punjab', division: 'Sialkot', district: 'Sialkot', city: 'Sialkot', latitude: 32.4945, longitude: 74.5229 },
        { province: 'Punjab', division: 'Bahawalpur', district: 'Bahawalpur', city: 'Bahawalpur', latitude: 29.3956, longitude: 71.6836 },
        { province: 'Punjab', division: 'Sargodha', district: 'Sargodha', city: 'Sargodha', latitude: 32.0836, longitude: 72.6711 },
        
        // Sindh
        { province: 'Sindh', division: 'Karachi', district: 'Karachi Central', city: 'Karachi', latitude: 24.8607, longitude: 67.0011 },
        { province: 'Sindh', division: 'Hyderabad', district: 'Hyderabad', city: 'Hyderabad', latitude: 25.3960, longitude: 68.3578 },
        { province: 'Sindh', division: 'Sukkur', district: 'Sukkur', city: 'Sukkur', latitude: 27.7052, longitude: 68.8574 },
        { province: 'Sindh', division: 'Larkana', district: 'Larkana', city: 'Larkana', latitude: 27.5590, longitude: 68.2123 },
        { province: 'Sindh', division: 'Mirpur Khas', district: 'Mirpur Khas', city: 'Mirpur Khas', latitude: 25.5276, longitude: 69.0111 },
        
        // Khyber Pakhtunkhwa
        { province: 'Khyber Pakhtunkhwa', division: 'Peshawar', district: 'Peshawar', city: 'Peshawar', latitude: 34.0151, longitude: 71.5249 },
        { province: 'Khyber Pakhtunkhwa', division: 'Mardan', district: 'Mardan', city: 'Mardan', latitude: 34.1958, longitude: 72.0447 },
        { province: 'Khyber Pakhtunkhwa', division: 'Abbottabad', district: 'Abbottabad', city: 'Abbottabad', latitude: 34.1495, longitude: 73.1995 },
        { province: 'Khyber Pakhtunkhwa', division: 'Swat', district: 'Swat', city: 'Mingora', latitude: 34.7797, longitude: 72.3603 },
        
        // Balochistan
        { province: 'Balochistan', division: 'Quetta', district: 'Quetta', city: 'Quetta', latitude: 30.1798, longitude: 66.9750 },
        { province: 'Balochistan', division: 'Turbat', district: 'Kech', city: 'Turbat', latitude: 26.0031, longitude: 63.0544 },
        { province: 'Balochistan', division: 'Gwadar', district: 'Gwadar', city: 'Gwadar', latitude: 25.1264, longitude: 62.3250 },
        
        // Islamabad Capital Territory
        { province: 'Islamabad Capital Territory', division: 'Islamabad', district: 'Islamabad', city: 'Islamabad', latitude: 33.6844, longitude: 73.0479 },
        
        // Azad Jammu & Kashmir
        { province: 'Azad Jammu & Kashmir', division: 'Muzaffarabad', district: 'Muzaffarabad', city: 'Muzaffarabad', latitude: 34.3700, longitude: 73.4711 },
        { province: 'Azad Jammu & Kashmir', division: 'Mirpur', district: 'Mirpur', city: 'Mirpur', latitude: 33.1480, longitude: 73.7516 },
        
        // Gilgit-Baltistan
        { province: 'Gilgit-Baltistan', division: 'Gilgit', district: 'Gilgit', city: 'Gilgit', latitude: 35.9208, longitude: 74.3080 },
        { province: 'Gilgit-Baltistan', division: 'Skardu', district: 'Skardu', city: 'Skardu', latitude: 35.2977, longitude: 75.6339 },
    ];

    await knex('geographic_zones').insert(zones);
    console.log(`Inserted ${zones.length} geographic zones`);
};
