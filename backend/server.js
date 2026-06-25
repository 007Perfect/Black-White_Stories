// Trigger restart
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const Admin = require('./models/Admin');
const bcrypt = require('bcrypt');
const errorHandler = require('./middleware/errorHandler');

// Load env vars
dotenv.config();

const app = express();

// Middleware
app.use(helmet());
const allowedOrigins = [
    'http://localhost:5173',
    process.env.FRONTEND_URL,
    process.env.CORS_ORIGIN
].filter(Boolean);

const corsOptions = {
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    optionsSuccessStatus: 200,
    credentials: true
};
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 500 // limit each IP to 500 requests per windowMs to prevent false positives in production
});
app.use('/api/', limiter);

// Basic route
app.get('/', (req, res) => {
    res.json({ message: 'StudioGallery API running' });
});

// Import Routes
const authRoutes = require('./routes/auth');
const categoriesRoutes = require('./routes/categories');
const imagesRoutes = require('./routes/images');
const contactRoutes = require('./routes/contact');
const dashboardRoutes = require('./routes/dashboard');

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/images', imagesRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Initialize DB and start server
const startServer = async () => {
    try {
        await connectDB();
        
        // Create default admin if not exists
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@blackandwhitestories.com';
        const adminPassword = process.env.ADMIN_PASSWORD || 'adminpassword123';
        
        const existingAdmin = await Admin.findOne({ email: adminEmail });
        if (!existingAdmin) {
            const salt = await bcrypt.genSalt(10);
            const hash = await bcrypt.hash(adminPassword, salt);
            await Admin.create({ email: adminEmail, passwordHash: hash });
            console.log(`Default admin created: ${adminEmail}`);
        }

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`); 
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();
