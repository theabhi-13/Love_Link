const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Proposal = require('../models/Proposal');

// @route   POST api/proposals
// @desc    Create a proposal
// @access  Private
router.post('/', auth, async (req, res) => {
    // Verify Payment
    const { message, imageUrl, razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;

    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
        return res.status(400).json({ msg: 'Payment required' });
    }

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const crypto = require('crypto');
    const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest('hex');

    if (expectedSignature !== razorpay_signature) {
        return res.status(400).json({ msg: 'Invalid payment signature' });
    }

    try {
        const newProposal = new Proposal({
            message,
            imageUrl,
            creator: req.user.id
        });
        const proposal = await newProposal.save();
        res.json(proposal);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/proposals
// @desc    Get all proposals for logged in user
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const proposals = await Proposal.find({ creator: req.user.id }).sort({ createdAt: -1 });
        res.json(proposals);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/proposals/:id
// @desc    Get proposal by ID (Public)
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const proposal = await Proposal.findById(req.params.id);
        if (!proposal) {
            return res.status(404).json({ msg: 'Proposal not found' });
        }
        res.json({
            message: proposal.message,
            imageUrl: proposal.imageUrl,
            creator: proposal.creator
        });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Proposal not found' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   POST api/proposals/:id/view
// @desc    Increment view count
// @access  Public
router.post('/:id/view', async (req, res) => {
    try {
        const proposal = await Proposal.findById(req.params.id);
        if (!proposal) {
            return res.status(404).json({ msg: 'Proposal not found' });
        }

        proposal.views += 1;
        if (proposal.views === 1) {
            proposal.openedAt = Date.now();
        }

        // Add Interaction
        if (req.body.viewerName) {
            proposal.interactions.push({
                name: req.body.viewerName,
                action: 'Viewed'
            });
        }

        await proposal.save();
        res.json(proposal);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/proposals/:id/accept
// @desc    Mark proposal as accepted
// @access  Public
router.post('/:id/accept', async (req, res) => {
    try {
        const proposal = await Proposal.findById(req.params.id);
        if (!proposal) {
            return res.status(404).json({ msg: 'Proposal not found' });
        }

        if (!proposal.accepted) {
            proposal.accepted = true;
            proposal.acceptedAt = Date.now();
        }

        // Add Interaction
        if (req.body.viewerName) {
            proposal.interactions.push({
                name: req.body.viewerName,
                action: 'Accepted'
            });
        }

        await proposal.save();
        res.json(proposal);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/proposals/:id/reject
// @desc    Log a "No" click (Resistance)
// @access  Public
router.post('/:id/reject', async (req, res) => {
    try {
        const proposal = await Proposal.findById(req.params.id);
        if (!proposal) {
            return res.status(404).json({ msg: 'Proposal not found' });
        }

        // Add Interaction
        if (req.body.viewerName) {
            proposal.interactions.push({
                name: req.body.viewerName,
                action: 'Rejected'
            });
        }

        await proposal.save();
        res.json(proposal);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/proposals/:id
// @desc    Delete a proposal
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const proposal = await Proposal.findById(req.params.id);

        if (!proposal) {
            return res.status(404).json({ msg: 'Proposal not found' });
        }

        // Check user
        if (proposal.creator.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        await Proposal.deleteOne({ _id: req.params.id });

        res.json({ msg: 'Proposal removed' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Proposal not found' });
        }
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
});

module.exports = router;
