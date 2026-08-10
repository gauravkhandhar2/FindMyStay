const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const ejsMate = require("ejs-mate");
const methodOverride = require("method-override");
const session = require("express-session");
const passport = require("passport");
const LocalStrategy = require("passport-local");

const User = require("./models/user");
const Listing = require("./models/app");

const listingRoutes = require("./routes/listing");
const authRoutes = require("./routes/auth");
const reviewRoutes = require("./routes/review");
const wishlistRoutes = require("./routes/wishlist");
const bookingRoutes = require("./routes/booking");

const app = express();

const PORT = process.env.PORT || 8086;
const MONGO_URL =
    process.env.MONGO_URL || "mongodb://127.0.0.1:27017/list";

const SESSION_SECRET =
    process.env.SESSION_SECRET || "findmystaysecret";

/* View engine */

app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

/* Core middleware */

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

/* Session */

app.use(
    session({
        secret: SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            sameSite: "lax",
            maxAge: 1000 * 60 * 60 * 24 * 7
        }
    })
);

/* Authentication */

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

/* Shared template data */

app.use((req, res, next) => {
    res.locals.currentUser = req.user || null;

    res.locals.search = {
        location: "",
        country: "",
        minPrice: "",
        maxPrice: "",
        sort: ""
    };

    next();
});

/* Home */

app.get(
    "/",
    async (req, res, next) => {
        try {
            const listings = await Listing.find({})
                .sort({ _id: -1 })
                .limit(4);

            res.render("home/index", { listings });
        } catch (error) {
            next(error);
        }
    }
);

/* Routes */

app.use("/", authRoutes);
app.use("/listing", listingRoutes);
app.use("/listing/:id/reviews", reviewRoutes);
app.use("/wishlist", wishlistRoutes);
app.use("/booking", bookingRoutes);

/* 404 */

app.use((req, res, next) => {
    const error = new Error("Page not found");
    error.statusCode = 404;
    next(error);
});

/* Error handler */

app.use((error, req, res, next) => {
    console.error(error);

    const statusCode = error.statusCode || 500;
    const message =
        error.message || "Something went wrong.";

    res.status(statusCode).render("error", {
        statusCode,
        message
    });
});

/* Start application */

/* MongoDB connection */
let isMongoConnected = false;

async function connectDB() {
    if (isMongoConnected && mongoose.connection.readyState === 1) {
        return;
    }

    await mongoose.connect(MONGO_URL);

    isMongoConnected = true;
    console.log("MongoDB connected");
}

/* Connect MongoDB before handling requests */
app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error("MongoDB connection failed:", error);
        next(error);
    }
});

/* Start application locally */
async function startServer() {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(
                `Server running at http://localhost:${PORT}`
            );
        });
    } catch (error) {
        console.error("MongoDB connection failed:", error);
        process.exit(1);
    }
}

/* Start server when running locally */
if (require.main === module) {
    startServer();
}

/* Export Express app for Vercel */
module.exports = app;
