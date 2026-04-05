const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Transaction = require('./models/Transaction');

dotenv.config();

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected for seeding...');

        // Clear existing data (Safely skips users)
        await Category.deleteMany({});
        await Product.deleteMany({});
        await Transaction.deleteMany({});
        console.log('Cleared existing data...');

        // 1. Create Categories
        const catElectronics = await Category.create({ name: 'Electronics 💻' });
        const catAccessories = await Category.create({ name: 'Accessories 🎧' });
        const catHardware = await Category.create({ name: 'Computer Hardware ⚙️' });
        const catOffice = await Category.create({ name: 'Office Supplies 📎' });
        
        console.log('Categories seeded.');

        // 2. Create Products
        const productsParams = [
            { name: 'MacBook Pro M3 16"', category: catElectronics._id, quantity: 25, price: 2499.00, lowStockThreshold: 5 },
            { name: 'Dell XPS 15 OLED', category: catElectronics._id, quantity: 18, price: 1899.00, lowStockThreshold: 5 },
            { name: 'Logitech MX Master 3S', category: catAccessories._id, quantity: 120, price: 99.99, lowStockThreshold: 20 },
            { name: 'Keychron K2 Mechanical Keyboard', category: catAccessories._id, quantity: 45, price: 85.00, lowStockThreshold: 10 },
            { name: 'Samsung 32" 4K Curved Monitor', category: catElectronics._id, quantity: 8, price: 450.00, lowStockThreshold: 10 },
            { name: 'AMD Ryzen 9 7950X', category: catHardware._id, quantity: 4, price: 599.00, lowStockThreshold: 5 },
            { name: 'NVIDIA RTX 4090 GPU', category: catHardware._id, quantity: 2, price: 1599.00, lowStockThreshold: 4 },
            { name: 'Herman Miller Ergonomic Chair', category: catOffice._id, quantity: 30, price: 1250.00, lowStockThreshold: 15 },
            { name: 'SteelSeries Arctis Pro', category: catAccessories._id, quantity: 3, price: 179.00, lowStockThreshold: 10 },
            { name: 'Uplift Standing Desk', category: catOffice._id, quantity: 12, price: 599.00, lowStockThreshold: 5 }
        ];

        const products = await Product.insertMany(productsParams);
        console.log('Products seeded.');

        // 3. Create Transactions History (Simulates previous stock movement)
        const txs = [];
        for (const p of products) {
            // Initial stocking (IN) simulating how they arrived at current capacity
            txs.push({
                product: p._id,
                type: 'IN',
                quantity: p.quantity + 10, 
                note: 'Initial bulk vendor shipment',
                timestamp: new Date(Date.now() - Math.floor(Math.random() * 15 + 5) * 24 * 60 * 60 * 1000)
            });

            // Random OUT showing some usage
            txs.push({
                product: p._id,
                type: 'OUT',
                quantity: 10,
                note: 'Retail storefront distribution',
                timestamp: new Date(Date.now() - Math.floor(Math.random() * 4 + 1) * 24 * 60 * 60 * 1000)
            });
            
            // Random secondary OUT to make logs richer
            if (Math.random() > 0.4) {
                txs.push({
                    product: p._id,
                    type: 'OUT',
                    quantity: Math.floor(Math.random() * 3) + 1,
                    note: 'Online e-commerce fulfillment',
                    timestamp: new Date()
                });
            }
        }

        await Transaction.insertMany(txs);
        console.log('Transactions seeded successfully.');

        console.log('✅ Seeding completely finished. You may close this script.');
        process.exit();
    } catch (error) {
        console.error('Error with data seeding', error);
        process.exit(1);
    }
};

seedData();
