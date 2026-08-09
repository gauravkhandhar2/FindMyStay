const express = require("express");
const router = express.Router();

const Booking = require("../models/booking");
const Listing = require("../models/app");

const wrapAsync = require("../utils/wrapAsync");
const ExpressError = require("../utils/ExpressError");
const { isLoggedIn } = require("../utils/middleware");

// ========================================
// SHOW BOOKING FORM
// ========================================

router.get(
    "/new/:listingId",
    isLoggedIn,
    wrapAsync(async (req, res) => {

        const listing = await Listing.findById(
            req.params.listingId
        );

        if (!listing) {
            throw new ExpressError(
                "Listing not found",
                404
            );
        }

        res.render("booking/form", {
            listing
        });
    })
);

// ========================================
// CHECK AVAILABILITY
// ========================================

router.get(
    "/:listingId/availability",
    isLoggedIn,
    wrapAsync(async (req, res) => {

        const listing = await Listing.findById(
            req.params.listingId
        );

        if (!listing) {
            return res.json({
                available: false,
                message: "Listing not found."
            });
        }

        const { checkIn, checkOut } = req.query;

        const startDate = new Date(checkIn);
        const endDate = new Date(checkOut);

        // Validate dates
        if (
            isNaN(startDate.getTime()) ||
            isNaN(endDate.getTime())
        ) {
            return res.json({
                available: false,
                message: "Please select valid dates."
            });
        }

        // Check checkout
        if (endDate <= startDate) {
            return res.json({
                available: false,
                message: "Check-out must be after check-in."
            });
        }

        // Find overlapping booking
        const conflictingBooking = await Booking.findOne({
            listing: listing._id,
            checkIn: { $lt: endDate },
            checkOut: { $gt: startDate }
        });

        if (conflictingBooking) {
            return res.json({
                available: false,
                message:
                    "This listing is not available for the selected dates."
            });
        }

        return res.json({
            available: true,
            message: "This listing is available!"
        });

    })
);


// ========================================
// CREATE BOOKING
// ========================================

router.post(
    "/:listingId",
    isLoggedIn,
    wrapAsync(async (req, res) => {

        const listing = await Listing.findById(
            req.params.listingId
        );

        if (!listing) {
            throw new ExpressError(
                "Listing not found",
                404
            );
        }


        // GET FORM DATA

        const {
            checkIn,
            checkOut,
            guests
        } = req.body.booking;


        // CONVERT DATES

        const startDate = new Date(checkIn);
        const endDate = new Date(checkOut);


        // VALIDATE DATES

        if (
            isNaN(startDate.getTime()) ||
            isNaN(endDate.getTime())
        ) {
            throw new ExpressError(
                "Please enter valid dates",
                400
            );
        }


        // CHECK CHECK-OUT

        if (endDate <= startDate) {
            throw new ExpressError(
                "Check-out date must be after check-in date",
                400
            );
        }


        // CHECK GUESTS

        const guestCount = Number(guests);

        if (!guestCount || guestCount < 1) {
            throw new ExpressError(
                "Guests must be at least 1",
                400
            );
        }

        // ========================================
// CHECK AVAILABILITY
// ========================================

const conflictingBooking = await Booking.findOne({
    listing: listing._id,
    checkIn: { $lt: endDate },
    checkOut: { $gt: startDate }
});

if (conflictingBooking) {
    throw new ExpressError(
        "This listing is not available for the selected dates.",
        400
    );
}


        // CALCULATE NIGHTS

        const millisecondsPerDay =
            1000 * 60 * 60 * 24;

        const nights = Math.ceil(
            (endDate - startDate) /
            millisecondsPerDay
        );


        // CALCULATE TOTAL PRICE

        const totalPrice =
            nights * Number(listing.price);


        // CREATE BOOKING

        const booking = new Booking({
            listing: listing._id,
            user: req.user._id,
            checkIn: startDate,
            checkOut: endDate,
            guests: guestCount,
            totalPrice: totalPrice
        });


        await booking.save();


        console.log(
            "BOOKING CREATED:",
            booking._id
        );


        // REDIRECT

        res.redirect(
            `/booking/${booking._id}`
        );
    })
);


// ========================================
// SHOW ONE BOOKING
// ========================================

router.get(
    "/:id",
    isLoggedIn,
    wrapAsync(async (req, res) => {

        const booking = await Booking
            .findById(req.params.id)
            .populate("listing")
            .populate("user");


        if (!booking) {
            throw new ExpressError(
                "Booking not found",
                404
            );
        }


        // ONLY BOOKING OWNER CAN VIEW

        if (
            !booking.user._id.equals(req.user._id)
        ) {
            throw new ExpressError(
                "You are not allowed to view this booking",
                403
            );
        }


        res.render("booking/show", {
            booking
        });
    })
);


// ========================================
// CANCEL BOOKING
// ========================================

// ========================================
// CANCEL BOOKING
// ========================================

router.post(
    "/:id/cancel",
    isLoggedIn,
    wrapAsync(async (req, res) => {

        const booking = await Booking.findById(
            req.params.id
        );

        if (!booking) {
            throw new ExpressError(
                "Booking not found",
                404
            );
        }

        // Only booking owner can cancel
        if (!booking.user.equals(req.user._id)) {
            throw new ExpressError(
                "You are not allowed to cancel this booking",
                403
            );
        }

        await Booking.findByIdAndDelete(
            req.params.id
        );

        console.log(
            "BOOKING CANCELLED:",
            req.params.id
        );

        res.redirect("/booking");
    })
);


// ========================================
// MY BOOKINGS
// ========================================

router.get(
    "/",
    isLoggedIn,
    wrapAsync(async (req, res) => {

        const bookings = await Booking
            .find({
                user: req.user._id
            })
            .populate("listing")
            .sort({
                createdAt: -1
            });


        res.render("booking/index", {
            bookings
        });
    })
);


module.exports = router;