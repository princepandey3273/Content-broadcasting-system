// this file is responsible to run SQL without needing the `mysql` terminal command

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

const command = process.argv[2];
const files = {
    "schema": path.join(__dirname, '..', 'database', 'schema.sql'),
    "seed": path.join(__dirname, '..', 'database', 'seed.sql'),
}

async function runSqlFile(filePath, description) {
    const sql = fs.readFileSync(filePath, 'utf8');
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        multipleStatements: true,
    });
    try {
        console.log(`Running ${description}...`);
        await connection.query(sql);
        console.log(`${description} completed successfully.`);
    } catch (error) {
        console.error(`Error running ${description}:`, error);
    } finally {
        await connection.end();
    }
}

async function main() {
    if (!files[command]) {
        console.error('Usage: node scripts/db.js [schema|seed]');
        process.exit(1);
    }

    await runSqlFile(files[command]);
    console.log(`Database ${command} completed.`);
}

main().catch((error) => {
    console.error('Error running script:', error.message);
    process.exit(1);
});