const express = require('express');
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/auth.routes');
const foodRoutes = require('./routes/food.routes');
const foodPartnerRoutes = require('./routes/food-partner.routes');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

const app = express();
app.use(cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    credentials: true
}));
app.use(cookieParser());
app.use(express.json());

// Add this to serve videos folder (videos are in project root, not backend folder)
const videosPath = path.join(__dirname, '../../videos');
console.log('__dirname:', __dirname);
console.log('Videos path:', videosPath);
console.log('Videos path exists:', require('fs').existsSync(videosPath));

// Serve videos with proper headers for video streaming
app.use('/videos', (req, res, next) => {
    const origin = req.headers.origin;
    if (origin === 'http://localhost:5173' || origin === 'http://localhost:5174') {
        res.header('Access-Control-Allow-Origin', origin);
    }
    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Accept-Ranges', 'bytes');
    res.header('Cache-Control', 'public, max-age=31536000');
    next();
}, express.static(videosPath));

app.get("/", (req, res) => {
    res.send("Hello World");
})

app.use('/api/auth', authRoutes);
app.use('/api/food', foodRoutes);
app.use('/api/food-partner', foodPartnerRoutes);

console.log("JWT Secret is:", process.env.JWT_SECRET);


module.exports = app;
