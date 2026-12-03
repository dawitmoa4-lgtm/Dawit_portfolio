
require('dotenv').config();

const bcrypt = require('bcrypt');
const db = require('./config/db');

async function createAdmin() {
    try {
        const username = process.env.ADMIN_USERNAME;
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!username || !email || !password) {
            throw new Error('Admin details are missing in .env');
        }

        if (password.length < 8) {
            throw new Error('Password must be at least 8 characters.');
        }

        const [admins] = await db.execute(
            'SELECT id FROM admins LIMIT 1'
        );

        if (admins.length > 0) {
            console.log('An admin account already exists.');
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await db.execute(
            `INSERT INTO admins (username, email, password)
             VALUES (?, ?, ?)`,
            [username, email, hashedPassword]
        );

        console.log('Admin account created successfully!');

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await db.end();
    }
}

createAdmin();
