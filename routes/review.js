const express = require("express");
const router = express.Router({ mergeParams: true });

const Listing = require("../models/app");
const Review = require("../models/review");

const wrapAsync = require("../utils/wrapAsync");
const ExpressError = require("../utils/ExpressError");
const { isLoggedIn } = require("../utils/middleware");

// ========================================
// CREATE REVIEW
// ========================================

router.post(
    "/",
    isLoggedIn,
    wrapAsync(async (req, res) => {

        const listing = await Listing.findById(req.params.id);

        if (!listing) {
            throw new ExpressError(404, "Listing not found");
        }

        const review = new Review({
            comment: req.body.review.comment,
            rating: Number(req.body.review.rating),
            author: req.user._id
        });

        await review.save();

        listing.reviews.push(review._id);

        await listing.save();

        res.redirect(`/listing/${listing._id}`);
    })
);


// ========================================
// DELETE REVIEW
// ========================================

router.delete(
    "/:reviewId",
    isLoggedIn,
    wrapAsync(async (req, res) => {

        const listing = await Listing.findById(req.params.id);

        if (!listing) {
            throw new ExpressError(404, "Listing not found");
        }

        await Review.findByIdAndDelete(req.params.reviewId);

        listing.reviews.pull(req.params.reviewId);

        await listing.save();

        res.redirect(`/listing/${listing._id}`);
    })
);


module.exports = router;