const express = require('express');
const sequelize = require('./config/db');
require('dotenv').config();

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

require('./src/model');

(async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connection established successfully');
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    }
})();

const appRoute = require('./src/route/appRoute');
app.use('/', appRoute);

app.use((err, req, res, next) => {
    console.error('Server Error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

const PORT = process.env.PORT || 4009;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
