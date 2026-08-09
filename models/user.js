const mongoose = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose");

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true
    },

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