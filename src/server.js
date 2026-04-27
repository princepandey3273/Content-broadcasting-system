const app = require('./app');
const pool = require('./config/db');
const PORT = Number(process.env.PORT || 3000);

async function startServer() {
    try {
        const connection = await pool.getConnection();
        console.log('Successfully connected to the database!');
        connection.release();

        app.listen(PORT, () => {
            console.log(`Content Broadcasting System running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Failed to connect to the database:', error);
        process.exit(1);
    }
}

startServer();
