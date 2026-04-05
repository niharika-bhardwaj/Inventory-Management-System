const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        default: 0
    },
    price: {
        type: Number,
        required: true
    },
    lowStockThreshold: {
        type: Number,
        required: true,
        default: 10
    }
}, { timestamps: true });

module.exports = mongoose.model('Product', ProductSchema);
