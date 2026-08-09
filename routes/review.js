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
            throw new ExpressError(
                404,
                "Listing not found."
            );
        }

        const reviewData = req.body.review || {};

        const comment = String(
            reviewData.comment || ""
        ).trim();

        const rating = Number(
            reviewData.rating
        );

        if (!comment) {
            throw new ExpressError(
                400,
                "Review comment cannot be empty."
            );
        }

        if (
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5
        ) {
            throw new ExpressError(
                400,
                "Rating must be between 1 and 5."
            );
        }

        const review = await Review.create({
            comment,
            rating,
            author: req.user._id
        });

        listing.reviews.push(review._id);

        await listing.save();

        res.redirect(
            `/listing/${listing._id}`
        );
    })
);

// ========================================
// DELETE REVIEW
// ========================================

router.delete(
    "/:reviewId",
    isLoggedIn,
    wrapAsync(async (req, res) => {
        const listing = await Listing.findById(
            req.params.id
        );

        if (!listing) {
            throw new ExpressError(
                404,
                "Listing not found."
            );
        }

        const review = await Review.findById(
            req.params.reviewId
        );

        if (!review) {
            throw new ExpressError(
                404,
                "Review not found."
            );
        }

        await Review.findByIdAndDelete(
            req.params.reviewId
        );

        listing.reviews.pull(
            req.params.reviewId
        );

        await listing.save();

        res.redirect(
            `/listing/${listing._id}`
        );
    })
);

module.exports = router;