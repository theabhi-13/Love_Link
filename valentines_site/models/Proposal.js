const mongoose = require('mongoose');

const ProposalSchema = new mongoose.Schema({
    creator: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    message: {
        type: String,
        required: true
    },
    imageUrl: {
        type: String,
        default: '' // Optional image URL
    },
    views: {
        type: Number,
        default: 0
    },
    interactions: [{
        name: String,
        action: String, // 'Viewed', 'Accepted'
        timestamp: {
            type: Date,
            default: Date.now
        }
    }],
    accepted: {
        type: Boolean,
        default: false
    },
    openedAt: {
        type: Date
    },
    acceptedAt: {
        type: Date
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Proposal', ProposalSchema);
