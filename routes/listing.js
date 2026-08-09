const express = require("express");
const router = express.Router();

const { listingSchema } = require("../schema");
const Listing = require("../models/app");

const wrapAsync = require("../utils/wrapAsync");
const ExpressError = require("../utils/ExpressError");
const { isHost } = require("../utils/middleware");

const validateListing = (req, res, next) => {
    const { error } = listingSchema.validate(req.body);

    if (error) {
        const message = error.details
            .map((detail) => detail.message)
            .join(", ");

        throw new ExpressError(400, message);
    }

    next();
};

const ensureListingOwner = (listing, user) => {
    if (!listing.owner) {
        throw new ExpressError(
            403,
            "This listing has no owner."
        );
    }

    if (!listing.owner.equals(user._id)) {
        throw new ExpressError(
            403,
            "You can only manage your own listings."
        );
    }
};

// ALL LISTINGS + SEARCH
router.get(
    "/",
    wrapAsync(async (req, res) => {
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

        if (location) {
            filter.location = {
                $regex: location,
                $options: "i"
            };
        }

        if (country) {
            filter.country = {
                $regex: country,
                $options: "i"
            };
        }

        const minimum = Number(minPrice);
        const maximum = Number(maxPrice);

        if (
            (minPrice && !Number.isNaN(minimum)) ||
            (maxPrice && !Number.isNaN(maximum))
        ) {
            const priceFilter = {};

            if (minPrice && !Number.isNaN(minimum)) {
                priceFilter.$gte = minimum;
            }

            if (maxPrice && !Number.isNaN(maximum)) {
                priceFilter.$lte = maximum;
            }

            if (Object.keys(priceFilter).length) {
                filter.price = priceFilter;
            }
        }

        let query = Listing.find(filter);

        if (sort === "priceAsc") {
            query = query.sort({ price: 1 });
        } else if (sort === "priceDesc") {
            query = query.sort({ price: -1 });
        } else {
            query = query.sort({ _id: -1 });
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
    })
);

// NEW LISTING
router.get(
    "/new",
    isHost,
    (req, res) => {
        res.render("listing/form");
    }
);

// MY LISTINGS
router.get(
    "/my-listings",
    isHost,
    wrapAsync(async (req, res) => {
        const listings = await Listing.find({
            owner: req.user._id
        }).sort({ _id: -1 });

        res.render("listing/my-listings", {
            listings
        });
    })
);

// CREATE LISTING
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

// VIEW LISTING
router.get(
    "/:id",
    wrapAsync(async (req, res) => {
        const listing = await Listing.findById(req.params.id)
            .populate("reviews");

        if (!listing) {
            throw new ExpressError(
                404,
                "Listing not found"
            );
        }

        res.render("listing/show", {
            li: listing
        });
    })
);

// EDIT LISTING
router.get(
    "/:id/edit",
    isHost,
    wrapAsync(async (req, res) => {
        const listing = await Listing.findById(
            req.params.id
        );

        if (!listing) {
            throw new ExpressError(
                404,
                "Listing not found"
            );
        }

        ensureListingOwner(
            listing,
            req.user
        );

        res.render("listing/edit", {
            li: listing
        });
    })
);

// UPDATE LISTING
router.put(
    "/:id",
    isHost,
    validateListing,
    wrapAsync(async (req, res) => {
        const listing = await Listing.findById(
            req.params.id
        );

        if (!listing) {
            throw new ExpressError(
                404,
                "Listing not found"
            );
        }

        ensureListingOwner(
            listing,
            req.user
        );

        await Listing.findByIdAndUpdate(
            req.params.id,
            req.body.listing,
            {
                new: true,
                runValidators: true
            }
        );

        res.redirect(
            `/listing/${req.params.id}`
        );
    })
);

// DELETE LISTING
router.delete(
    "/:id",
    isHost,
    wrapAsync(async (req, res) => {
        const listing = await Listing.findById(
            req.params.id
        );

        if (!listing) {
            throw new ExpressError(
                404,
                "Listing not found"
            );
        }

        ensureListingOwner(
            listing,
            req.user
        );

        await Listing.findByIdAndDelete(
            req.params.id
        );

        res.redirect("/listing");
    })
);

module.exports = router;