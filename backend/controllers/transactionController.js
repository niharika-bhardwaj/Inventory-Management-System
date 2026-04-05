const Transaction = require('../models/Transaction');
const Product = require('../models/Product');

exports.createTransaction = async (req, res) => {
    try {
        const { product: productId, type, quantity, note } = req.body;
        
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ msg: 'Product not found' });
        }

        const qtyNum = Number(quantity);
        if (type === 'OUT' && product.quantity < qtyNum) {
            return res.status(400).json({ msg: 'Insufficient stock for this transaction' });
        }

        const transaction = new Transaction({
            product: productId,
            type,
            quantity: qtyNum,
            note
        });

        await transaction.save();

        if (type === 'IN') {
            product.quantity += qtyNum;
        } else if (type === 'OUT') {
            product.quantity -= qtyNum;
        }
        await product.save();

        await transaction.populate('product', 'name price');

        res.json(transaction);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.getTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find()
            .populate('product', 'name price')
            .sort({ timestamp: -1 });
        res.json(transactions);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
