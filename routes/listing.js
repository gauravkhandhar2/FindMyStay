const express = require("express");
const router = express.Router();

const { listingSchema } = require("../schema");
const Listing = require("../models/app");

const wrapAsync = require("../utils/wrapAsync");
const ExpressError = require("../utils/ExpressError");

const {
    isLoggedIn,
    isHost
} = require("../utils/middleware");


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
// HOST ONLY
// ========================================

router.get("/new", isHost, (req, res) => {




    console.log(
        "NEW LISTING USER:",
        req.user.username,
        "ROLE:",
        req.user.role
    );

    res.render("listing/form");

});

// ========================================
// MY LISTINGS
// HOST ONLY
// ========================================

router.get(
    "/my-listings",
    isHost,
    wrapAsync(async (req, res) => {

        const listings = await Listing.find({
            owner: req.user._id
        });

        res.render("listing/my-listings", {
            listings
        });

    })
);

// ========================================
// CREATE NEW LISTING
// HOST ONLY
// ========================================

router.post(
    "/",
    isHost,
    validateListing,
    wrapAsync(async (req, res) => {

        const listing = new Listing({
            ...req.body.listing,
            owner: req.user._id
        });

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
// HOST + OWNER ONLY
// ========================================

router.get(
    "/:id/edit",
    isHost,
    wrapAsync(async (req, res) => {

        const li = await Listing.findById(req.params.id);

        if (!li) {
            throw new ExpressError(404, "Listing not found");
        }

        // Check ownership
        if (!li.owner) {
            throw new ExpressError(
                403,
                "This listing has no owner."
            );
        }

        if (!li.owner.equals(req.user._id)) {
            throw new ExpressError(
                403,
                "Access denied. You can only edit your own listings."
            );
        }

        res.render("listing/edit", { li });

    })
);


// ========================================
// UPDATE LISTING
// HOST + OWNER ONLY
// ========================================

router.put(
    "/:id",
    isHost,
    validateListing,
    wrapAsync(async (req, res) => {

        const li = await Listing.findById(req.params.id);

        if (!li) {
            throw new ExpressError(404, "Listing not found");
        }

        // Check ownership
        if (!li.owner) {
            throw new ExpressError(
                403,
                "This listing has no owner."
            );
        }

        if (!li.owner.equals(req.user._id)) {
            throw new ExpressError(
                403,
                "Access denied. You can only update your own listings."
            );
        }

        await Listing.findByIdAndUpdate(
            req.params.id,
            req.body.listing,
            {
                new: true,
                runValidators: true
            }
        );

        res.redirect(`/listing/${req.params.id}`);

    })
);


// ========================================
// DELETE LISTING
// HOST + OWNER ONLY
// ========================================

router.delete(
    "/:id",
    isHost,
    wrapAsync(async (req, res) => {

        const li = await Listing.findById(req.params.id);

        if (!li) {
            throw new ExpressError(404, "Listing not found");
        }

        // Check ownership
        if (!li.owner) {
            throw new ExpressError(
                403,
                "This listing has no owner."
            );
        }

        if (!li.owner.equals(req.user._id)) {
            throw new ExpressError(
                403,
                "Access denied. You can only delete your own listings."
            );
        }

        await Listing.findByIdAndDelete(req.params.id);

        res.redirect("/listing");

    })
);


// ========================================
// EXPORT
// ========================================

module.exports = router;