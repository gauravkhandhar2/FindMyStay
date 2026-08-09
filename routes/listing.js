const express = require("express");
const router = express.Router();

const { listingSchema } = require("../schema");
const Listing = require("../models/app");

const wrapAsync = require("../utils/wrapAsync");
const ExpressError = require("../utils/ExpressError");
const { isLoggedIn } = require("../utils/middleware");

// ========================================
// VALIDATE LISTING
// ========================================

const validateListing = (req, res, next) => {

    const { error } = listingSchema.validate(req.body);

    if (error) {
        const errMsg = error.details
            .map((el) => el.message)
            .join(", ");

        throw new ExpressError(400, errMsg);
    }

    next();
};


// ========================================
// ALL LISTINGS + SEARCH
// ========================================

router.get("/", wrapAsync(async (req, res) => {

    let {
        location = "",
        country = "",
        minPrice = "",
        maxPrice = "",
        sort = ""
    } = req.query;

    location = String(location).trim();
    country = String(country).trim();
    minPrice = String(minPrice).trim();
    maxPrice = String(maxPrice).trim();

    const filter = {};

    // LOCATION
    if (location) {
        filter.location = {
            $regex: location,
            $options: "i"
        };
    }

    // COUNTRY
    if (country) {
        filter.country = {
            $regex: country,
            $options: "i"
        };
    }

    // PRICE
    if (minPrice || maxPrice) {

        const priceFilter = {};

        if (minPrice && !isNaN(Number(minPrice))) {
            priceFilter.$gte = Number(minPrice);
        }

        if (maxPrice && !isNaN(Number(maxPrice))) {
            priceFilter.$lte = Number(maxPrice);
        }

        if (Object.keys(priceFilter).length > 0) {
            filter.price = priceFilter;
        }
    }

    // DATABASE QUERY
    let query = Listing.find(filter);

    // SORT
    if (sort === "priceAsc") {
        query = query.sort({ price: 1 });
    }

    if (sort === "priceDesc") {
        query = query.sort({ price: -1 });
    }

    const datalist = await query;

    res.render("listing/index", {
        datalist,

        search: {
            location,
            country,
            minPrice,
            maxPrice,
            sort
        }
    });

}));


// ========================================
// NEW LISTING FORM
// ========================================

router.get("/new", isLoggedIn, (req, res) => {
    res.render("listing/form");
});


// ========================================
// CREATE NEW LISTING
// ========================================

router.post(
    "/",
    isLoggedIn,
    validateListing,
    wrapAsync(async (req, res) => {

        const listing = new Listing(req.body.listing);

        await listing.save();

        res.redirect("/listing");

    })
);


// ========================================
// VIEW ONE LISTING
// ========================================

router.get(
    "/:id",
    wrapAsync(async (req, res) => {

        const li = await Listing.findById(req.params.id)
            .populate("reviews");

        if (!li) {
            throw new ExpressError(404, "Listing not found");
        }

        res.render("listing/show", { li });

    })
);


// ========================================
// EDIT LISTING FORM
// ========================================

router.get(
    "/:id/edit",
    isLoggedIn,
    wrapAsync(async (req, res) => {

        const li = await Listing.findById(req.params.id);

        if (!li) {
            throw new ExpressError(404, "Listing not found");
        }

        res.render("listing/edit", { li });

    })
);


// ========================================
// UPDATE LISTING
// ========================================

router.put(
    "/:id",
    isLoggedIn,
    validateListing,
    wrapAsync(async (req, res) => {

        const updatedListing = await Listing.findByIdAndUpdate(
            req.params.id,
            req.body.listing,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedListing) {
            throw new ExpressError(404, "Listing not found");
        }

        res.redirect(`/listing/${req.params.id}`);

    })
);


// ========================================
// DELETE LISTING
// ========================================

router.delete(
    "/:id",
    isLoggedIn,
    wrapAsync(async (req, res) => {

        const deletedListing = await Listing.findByIdAndDelete(
            req.params.id
        );

        if (!deletedListing) {
            throw new ExpressError(404, "Listing not found");
        }

        res.redirect("/listing");

    })
);


// ========================================
// EXPORT
// ========================================

module.exports = router;