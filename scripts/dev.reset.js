// dev.reset.js
// This script resets the development environment by clearing the database and seeding it with mock data.

const cloud = require('wx-server-sdk');

cloud.init();

const db = cloud.database();

async function resetDatabase() {
    try {
        // Clear existing data
        await db.collection('activities').remove({});
        await db.collection('signups').remove({});
        await db.collection('lineups').remove({});
        await db.collection('matchStats').remove({});
        
        console.log('Database cleared successfully.');

        // Seed mock data
        const mockData = require('./seed.mock.js');
        await db.collection('activities').add(mockData.activities);
        await db.collection('signups').add(mockData.signups);
        await db.collection('lineups').add(mockData.lineups);
        await db.collection('matchStats').add(mockData.matchStats);

        console.log('Mock data seeded successfully.');
    } catch (error) {
        console.error('Error resetting database:', error);
    }
}

resetDatabase();