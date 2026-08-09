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
                404,
                "Listing not found"
            );
        }

        res.render("booking/form", {
            listing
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
                404,
                "Listing not found"
            );
        }


        // ========================================
        // GET FORM DATA
        // ========================================

        const {
            checkIn,
            checkOut,
            guests
        } = req.body.booking;


        // ========================================
        // CONVERT DATES
        // ========================================

        const startDate = new Date(checkIn);
        const endDate = new Date(checkOut);


        // ========================================
        // VALIDATE DATES
        // ========================================

        if (
            isNaN(startDate.getTime()) ||
            isNaN(endDate.getTime())
        ) {
            throw new ExpressError(
                400,
                "Please enter valid dates"
            );
        }


        // ========================================
        // CHECK CHECK-OUT DATE
        // ========================================

        if (endDate <= startDate) {
            throw new ExpressError(
                400,
                "Check-out date must be after check-in date"
            );
        }


        // ========================================
        // CHECK GUESTS
        // ========================================

        const guestCount = Number(guests);

        if (!guestCount || guestCount < 1) {
            throw new ExpressError(
                400,
                "Guests must be at least 1"
            );
        }


        // ========================================
        // CHECK AVAILABILITY
        // ========================================

        const overlappingBooking = await Booking.findOne({

            listing: listing._id,

            checkIn: {
                $lt: endDate
            },

            checkOut: {
                $gt: startDate
            }

        });


        // ========================================
        // BOOKING NOT AVAILABLE
        // ========================================

        if (overlappingBooking) {

            throw new ExpressError(
                400,
                "This property is already booked for the selected dates. Please choose different dates."
            );

        }


        // ========================================
        // CALCULATE NIGHTS
        // ========================================

        const millisecondsPerDay =
            1000 * 60 * 60 * 24;

        const nights = Math.ceil(
            (endDate - startDate) /
            millisecondsPerDay
        );


        // ========================================
        // CALCULATE TOTAL PRICE
        // ========================================

        const totalPrice =
            nights * Number(listing.price);


        // ========================================
        // CREATE BOOKING
        // ========================================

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


        // ========================================
        // REDIRECT TO BOOKING
        // ========================================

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
                404,
                "Booking not found"
            );

        }


        res.render("booking/show", {
            booking
        });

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