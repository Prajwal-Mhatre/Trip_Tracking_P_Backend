const mongoose = require('mongoose');

const FCMTokenSchema = new mongoose.Schema({
    userId: {
        type: String,
    },
    token: [
        {
            device_token: {
                type: String,
                required: true,
            },
            device_type: {
                type: String,
                required: true,
            },
            userType: {
                type: String,
            },
            is_active:  { type: Boolean, default: true },
        }
    ],
    userType: { type: String },
    is_verified:  { type: Boolean, default: false },
    is_deleted:  { type: Boolean, default: false },
}, {
    timestamps: true
});

module.exports = FCMToken = mongoose.model('fcmtoken', FCMTokenSchema);