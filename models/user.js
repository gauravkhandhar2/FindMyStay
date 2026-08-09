const mongoose = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose");

const userSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true
        },

        role: {
            type: String,
            enum: ["guest", "host"],
            default: "guest",
            required: true
        },

        wishlist: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Listing"
            }
        ]
    },
    {
        timestamps: true
    }
);

userSchema.plugin(
    passportLocalMongoose.default || passportLocalMongoose
);

module.exports = mongoose.model("User", userSchema);