
const express = require('express');
const cors = require('cors');
require('dotenv').config();


const db = require('./utils/dbConnection');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');


const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);


app.get('/', (req, res) => {
    res.send("Sunbeam Course Management System API is Running!");
});


app.get('/test-db', (req, res) => {

    db.query('SELECT 1 AS result', (err, result) => {

        if (err) {
            return res.status(500).json({
                message: "Database Connection Failed",
                error: err.message
            });
        }

        res.json({
            message: "Database Connected Successfully!",
            data: result
        });

    });

});


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});