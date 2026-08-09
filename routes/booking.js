const express = require("express");
const router = express.Router();

const Booking = require("../models/booking");
const Listing = require("../models/app");

const wrapAsync = require("../utils/wrapAsync");
const ExpressError = require("../utils/ExpressError");
const { isLoggedIn } = require("../utils/middleware");

// ========================================
// HELPERS
// ========================================

const getValidDates = (checkIn, checkOut) => {
    const startDate = new Date(checkIn);
    const endDate = new Date(checkOut);

    if (
        Number.isNaN(startDate.getTime()) ||
        Number.isNaN(endDate.getTime())
    ) {
        throw new ExpressError(
            "Please select valid check-in and check-out dates.",
            400
        );
    }

    if (endDate <= startDate) {
        throw new ExpressError(
            "Check-out date must be after check-in date.",
            400
        );
    }

    return { startDate, endDate };
};

const findConflictingBooking = async (
    listingId,
    startDate,
    endDate
) => {
    return Booking.findOne({
        listing: listingId,
        checkIn: { $lt: endDate },
        checkOut: { $gt: startDate }
    });
};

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
                "Listing not found.",
                404
            );
        }

        res.render("booking/form", { listing });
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
            return res.status(404).json({
                available: false,
                message: "Listing not found."
            });
        }

        try {
            const { startDate, endDate } =
                getValidDates(
                    req.query.checkIn,
                    req.query.checkOut
                );

            const conflictingBooking =
                await findConflictingBooking(
                    listing._id,
                    startDate,
                    endDate
                );

            if (conflictingBooking) {
                return res.json({
                    available: false,
                    message:
                        "This listing is not available for the selected dates."
                });
            }

            return res.json({
                available: true,
                message:
                    "This listing is available."
            });
        } catch (error) {
            return res.status(400).json({
                available: false,
                message: error.message
            });
        }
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
                "Listing not found.",
                404
            );
        }

        const bookingData = req.body.booking || {};

        const {
            checkIn,
            checkOut,
            guests
        } = bookingData;

        const { startDate, endDate } =
            getValidDates(
                checkIn,
                checkOut
            );

        const guestCount = Number(guests);

        if (
            !Number.isInteger(guestCount) ||
            guestCount < 1
        ) {
            throw new ExpressError(
                "Guests must be at least 1.",
                400
            );
        }

        const conflictingBooking =
            await findConflictingBooking(
                listing._id,
                startDate,
                endDate
            );

        if (conflictingBooking) {
            throw new ExpressError(
                "This listing is not available for the selected dates.",
                400
            );
        }

        const millisecondsPerDay =
            1000 * 60 * 60 * 24;

        const nights = Math.ceil(
            (endDate - startDate) /
            millisecondsPerDay
        );

        const totalPrice =
            nights * Number(listing.price);

        const booking = await Booking.create({
            listing: listing._id,
            user: req.user._id,
            checkIn: startDate,
            checkOut: endDate,
            guests: guestCount,
            totalPrice
        });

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
        const booking = await Booking.findById(
            req.params.id
        )
            .populate("listing")
            .populate("user");

        if (!booking) {
            throw new ExpressError(
                "Booking not found.",
                404
            );
        }

        if (
            !booking.user ||
            !booking.user._id.equals(req.user._id)
        ) {
            throw new ExpressError(
                "You are not allowed to view this booking.",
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

router.post(
    "/:id/cancel",
    isLoggedIn,
    wrapAsync(async (req, res) => {
        const booking = await Booking.findById(
            req.params.id
        );

        if (!booking) {
            throw new ExpressError(
                "Booking not found.",
                404
            );
        }

        if (!booking.user.equals(req.user._id)) {
            throw new ExpressError(
                "You are not allowed to cancel this booking.",
                403
            );
        }

        await Booking.findByIdAndDelete(
            booking._id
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
        const bookings = await Booking.find({
            user: req.user._id
        })
            .populate("listing")
            .sort({ createdAt: -1 });

        res.render("booking/index", {
            bookings
        });
    })
);

module.exports = router;