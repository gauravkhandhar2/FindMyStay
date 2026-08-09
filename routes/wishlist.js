const express = require("express");
const router = express.Router();

const Listing = require("../models/app");
const { isLoggedIn } = require("../utils/middleware");
const wrapAsync = require("../utils/wrapAsync");

// ========================================
// SHOW MY WISHLIST
// ========================================

router.get(
    "/",
    isLoggedIn,
    wrapAsync(async (req, res) => {
        const user = await req.user.populate("wishlist");

        res.render("wishlist/index", {
            listings: user.wishlist
        });
    })
);

// ========================================
// SAVE LISTING
// ========================================

router.post(
    "/:id",
    isLoggedIn,
    wrapAsync(async (req, res) => {
        const listing = await Listing.findById(req.params.id);

        if (!listing) {
            return res.status(404).send("Listing not found");
        }

        const user = req.user;

        if (!user.wishlist.some(id => id.equals(listing._id))) {
            user.wishlist.push(listing._id);
            await user.save();
        }

        res.redirect(`/listing/${listing._id}`);
    })
);

// ========================================
// REMOVE LISTING
// ========================================

router.delete(
    "/:id",
    isLoggedIn,
    wrapAsync(async (req, res) => {
        req.user.wishlist.pull(req.params.id);

        await req.user.save();

        res.redirect("/wishlist");
    })
);

module.exports = router;