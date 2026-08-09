const express = require("express");
const router = express.Router();

const Listing = require("../models/app");

const { isLoggedIn } = require("../utils/middleware");
const wrapAsync = require("../utils/wrapAsync");

// ========================================
// SHOW WISHLIST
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
// ADD TO WISHLIST
// ========================================

router.post(
    "/:id",
    isLoggedIn,
    wrapAsync(async (req, res) => {
        const listing = await Listing.findById(req.params.id);

        if (!listing) {
            return res.status(404).send(
                "Listing not found."
            );
        }

        const alreadySaved = req.user.wishlist.some(
            (listingId) =>
                listingId.equals(listing._id)
        );

        if (!alreadySaved) {
            req.user.wishlist.push(listing._id);
            await req.user.save();
        }

        res.redirect(
            `/listing/${listing._id}`
        );
    })
);

// ========================================
// REMOVE FROM WISHLIST
// ========================================

router.delete(
    "/:id",
    isLoggedIn,
    wrapAsync(async (req, res) => {
        const listing = await Listing.findById(
            req.params.id
        );

        if (!listing) {
            return res.status(404).send(
                "Listing not found."
            );
        }

        req.user.wishlist.pull(listing._id);

        await req.user.save();

        res.redirect("/wishlist");
    })
);

module.exports = router;