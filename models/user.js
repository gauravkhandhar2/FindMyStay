const mongoose = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose");

const userSchema = new mongoose.Schema({

    email: {
        type: String,
        required: true,
        unique: true
    },

    // ========================================
    // USER ROLE
    // ========================================

    role: {
        type: String,
        enum: ["guest", "host"],
        default: "guest",
        required: true
    },

    // ========================================
    // WISHLIST
    // ========================================

    wishlist: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Listing"
        }
    ]

});

userSchema.plugin(
    passportLocalMongoose.default || passportLocalMongoose
);

const User = mongoose.model("User", userSchema);

module.exports = User;