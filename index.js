const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const ejsMate = require("ejs-mate");
const methodOverride = require("method-override");

const session = require("express-session");
const passport = require("passport");
const LocalStrategy = require("passport-local");

const User = require("./models/user.js");

const listingRoutes = require("./routes/listing.js");
const authRoutes = require("./routes/auth.js");
const reviewRoutes = require("./routes/review.js");
const wishlistRoutes = require("./routes/wishlist.js");
const bookingRoutes = require("./routes/booking.js");

// ========================================
// BASIC CONFIGURATION
// ========================================

app.engine("ejs", ejsMate);

app.set("view engine", "ejs");

app.set("views", path.join(__dirname, "views"));


// ========================================
// MIDDLEWARE
// ========================================

app.use(express.urlencoded({ extended: true }));

app.use(methodOverride("_method"));

app.use(express.static(path.join(__dirname, "public")));


// ========================================
// SESSION
// ========================================

app.use(
    session({
        secret: "findmystaysecret",
        resave: false,
        saveUninitialized: false
    })
);


// ========================================
// PASSPORT
// ========================================

app.use(passport.initialize());

app.use(passport.session());

// Passport Local Strategy
passport.use(new LocalStrategy(User.authenticate()));

// Save user in session
passport.serializeUser(User.serializeUser());

// Get user from session
passport.deserializeUser(User.deserializeUser());


// ========================================
// CURRENT USER + SEARCH DEFAULTS
// ========================================

app.use((req, res, next) => {

    // Logged-in user
    res.locals.currentUser = req.user || null;

    // Default search values
    res.locals.search = {
        location: "",
        country: "",
        minPrice: "",
        maxPrice: ""
    };

    next();
});


// ========================================
// MONGODB
// ========================================

mongoose
    .connect("mongodb://127.0.0.1:27017/list")
    .then(() => {
        console.log("MongoDB connected ✅");
    })
    .catch((err) => {
        console.log("MongoDB connection error ❌");
        console.log(err);
    });


// ========================================
// HOME
// ========================================

app.get("/", async (req, res) => {

    try {

        const Listing = require("./models/app.js");

        // Get a few listings for Featured Listings
        const listings = await Listing.find({}).limit(4);

        res.render("home/index", {
            listings
        });

    } catch (err) {

        console.log("Home page error:", err);

        res.status(500).send("Something went wrong");
    }
});


// ========================================
// AUTH ROUTES
// ========================================

app.use("/", authRoutes);


// ========================================
// LISTING ROUTES
// ========================================

app.use("/listing", listingRoutes);
app.use("/listing/:id/reviews", reviewRoutes);
app.use("/wishlist", wishlistRoutes);
app.use("/booking", bookingRoutes);

// ========================================
// ERROR HANDLER
// ========================================

app.use((err, req, res, next) => {

    console.log(err);

    const statusCode = err.status || 500;

    const message =
        err.message || "Something went wrong!";

    res.status(statusCode).send(message);
});


// ========================================
// START SERVER
// ========================================

app.listen(8086, () => {

    console.log(
        "🚀 Server running at http://localhost:8086"
    );

});