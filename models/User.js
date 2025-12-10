const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'Username is required'],
        unique: true,
        trim: true,
    },
    // email: {
    //     type: String,
    //     required: true,
    //     trim: true,
    //     unique: true
    // },
    password: {
        type: String,
        required: [true, 'Password is required'],
    }
});

module.exports = mongoose.model('User', userSchema);