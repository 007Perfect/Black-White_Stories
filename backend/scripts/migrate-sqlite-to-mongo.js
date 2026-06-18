const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('../config/db');
const mongoose = require('mongoose');

// Mongoose Models
const Admin = require('../models/Admin');
const Category = require('../models/Category');
const Image = require('../models/Image');
const Contact = require('../models/Contact');

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const sqliteDbPath = path.resolve(__dirname, '../database/database.sqlite');

async function migrate() {
    console.log('Starting migration...');

    // Connect to MongoDB
    try {
        await connectDB();
        console.log('Connected to MongoDB.');
    } catch (err) {
        console.error('Failed to connect to MongoDB:', err);
        process.exit(1);
    }

    // Connect to SQLite
    let sqliteDb;
    try {
        sqliteDb = await open({
            filename: sqliteDbPath,
            driver: sqlite3.Database
        });
        console.log('Connected to SQLite.');
    } catch (err) {
        console.error('Failed to connect to SQLite:', err);
        process.exit(1);
    }

    try {
        // 1. Migrate Admins
        console.log('Migrating admins...');
        const admins = await sqliteDb.all('SELECT * FROM admins');
        for (const admin of admins) {
            const existingAdmin = await Admin.findOne({ email: admin.email });
            if (!existingAdmin) {
                await Admin.create({
                    email: admin.email,
                    passwordHash: admin.password_hash,
                    createdAt: admin.created_at
                });
            }
        }
        console.log(`Migrated ${admins.length} admins.`);

        // 2. Migrate Categories
        console.log('Migrating categories...');
        const categories = await sqliteDb.all('SELECT * FROM categories');
        const categoryMap = {}; // Maps SQLite category ID to MongoDB ObjectId
        for (const cat of categories) {
            let mongoCat = await Category.findOne({ name: cat.name });
            if (!mongoCat) {
                mongoCat = await Category.create({
                    name: cat.name,
                    description: cat.description,
                    createdAt: cat.created_at
                });
            }
            categoryMap[cat.id] = mongoCat._id;
        }
        console.log(`Migrated ${categories.length} categories.`);

        // 3. Migrate Images
        console.log('Migrating images...');
        const images = await sqliteDb.all('SELECT * FROM images');
        let imageCount = 0;
        for (const img of images) {
            const existingImg = await Image.findOne({ cloudinaryPublicId: img.cloudinary_public_id });
            if (!existingImg) {
                await Image.create({
                    cloudinaryPublicId: img.cloudinary_public_id,
                    imageUrl: img.image_url,
                    caption: img.caption,
                    category: img.category_id ? categoryMap[img.category_id] : null,
                    width: img.width,
                    height: img.height,
                    createdAt: img.created_at
                });
                imageCount++;
            }
        }
        console.log(`Migrated ${imageCount} new images (out of ${images.length} total).`);

        // 4. Migrate Contacts
        console.log('Migrating contacts...');
        const contacts = await sqliteDb.all('SELECT * FROM contacts');
        let contactCount = 0;
        for (const contact of contacts) {
            const existingContact = await Contact.findOne({ email: contact.email, message: contact.message });
            if (!existingContact) {
                await Contact.create({
                    name: contact.name,
                    phone: contact.phone,
                    email: contact.email,
                    eventType: contact.event_type,
                    eventDate: contact.event_date,
                    message: contact.message,
                    createdAt: contact.created_at
                });
                contactCount++;
            }
        }
        console.log(`Migrated ${contactCount} new contacts (out of ${contacts.length} total).`);

        console.log('Migration completed successfully.');
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await mongoose.connection.close();
        await sqliteDb.close();
        console.log('Connections closed.');
    }
}

migrate();
