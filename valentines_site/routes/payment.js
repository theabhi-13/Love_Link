const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
// const auth = require('../middleware/auth'); // Optional: require auth to create order

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// @route   POST api/payment/order
// @desc    Create a Razorpay order
// @access  Public (or Private)
router.post('/order', async (req, res) => {
    try {
        const options = {
            amount: 690, // amount in the smallest currency unit (6.90 * 100 paise)
            currency: 'INR',
            receipt: 'receipt_' + Date.now(),
        };

        const order = await razorpay.orders.create(options);
        res.json(order);
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Error creating order', error: err.message });
    }
});

// @route   GET api/payment/key
// @desc    Get Razorpay Key ID
// @access  Public
router.get('/key', (req, res) => {
    res.json({ key: process.env.RAZORPAY_KEY_ID });
});

module.exports = router;
