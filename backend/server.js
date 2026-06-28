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
app.set('trust proxy', 1);

// Middleware
app.use(helmet());
const isProduction = process.env.NODE_ENV === 'production';
const allowedOrigins = [
    !isProduction && 'http://localhost:5173',
    process.env.FRONTEND_URL,
    process.env.CORS_ORIGIN
].filter(Boolean);

const corsOptions = {
    origin: function (origin, callback) {
        if (!origin && !isProduction) {
            callback(null, true);
        } else {
            const normalizedOrigin = origin ? origin.replace(/\/$/, '') : '';
            const normalizedAllowed = allowedOrigins.map(o => o ? o.replace(/\/$/, '') : '');
            if (normalizedAllowed.includes(normalizedOrigin)) {
                callback(null, true);
            } else {
                callback(new Error('Not allowed by CORS'));
            }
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

// Session for CSRF
const session = require('express-session');
app.use(session({
    secret: process.env.JWT_SECRET || 'fallback_session_secret',
    resave: false,
    saveUninitialized: true,
    cookie: {
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax',
        httpOnly: true
    }
}));

// CSRF Protection
const { csrfSync } = require('csrf-sync');
const { csrfSynchronisedProtection, generateToken } = csrfSync({
    getTokenFromRequest: (req) => req.headers['x-csrf-token'],
});

// Basic route
app.get('/', (req, res) => {
    res.json({ message: 'StudioGallery API running' });
});

app.get('/api/csrf-token', (req, res) => {
    res.json({ token: generateToken(req, true) });
});

// Import Routes
const authRoutes = require('./routes/auth');
const categoriesRoutes = require('./routes/categories');
const imagesRoutes = require('./routes/images');
const contactRoutes = require('./routes/contact');
const dashboardRoutes = require('./routes/dashboard');

// Apply CSRF protection to all state-changing routes
app.use(csrfSynchronisedProtection);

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
        
        // Create default admin if not exists (Securely)
        if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
            console.error('CRITICAL ERROR: ADMIN_EMAIL and ADMIN_PASSWORD must be defined in environment variables.');
            process.exit(1);
        }
        
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;
        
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
