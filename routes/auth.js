const express = require("express");
const router = express.Router();

const passport = require("passport");
const User = require("../models/user");

// ========================================
// REGISTER PAGE
// GET /register
// ========================================

router.get("/register", (req, res) => {
    res.render("users/register", {
        error: null,
        username: "",
        email: ""
    });
});


// ========================================
// REGISTER USER
// POST /register
// ========================================

router.post("/register", async (req, res, next) => {

    // Keep these outside try
    const { username, email, password } = req.body;

    try {

        // Create new user
        const newUser = new User({
            username,
            email
        });

        // Register user with Passport-Local-Mongoose
        const registeredUser = await User.register(
            newUser,
            password
        );

        console.log("User registered successfully:", username);

        // Login automatically after registration
        req.login(registeredUser, (err) => {

            if (err) {
                return next(err);
            }

            res.redirect("/listing");
        });

    } catch (err) {

        console.log("Registration error:", err.message);

        // Duplicate username/email
        let message =
            "Username or email already exists. Please try another one.";

        // Send user back to registration page
        res.status(400).render("users/register", {

            error: message,

            // Keep entered values
            username: username || "",
            email: email || ""

        });
    }
});


// ========================================
// LOGIN PAGE
// GET /login
// ========================================

router.get("/login", (req, res) => {

    res.render("users/login", {
        error: null
    });

});


// ========================================
// LOGIN
// POST /login
// ========================================

router.post(
    "/login",

    passport.authenticate("local", {
        failureRedirect: "/login"
    }),

    (req, res) => {

        console.log("User logged in:", req.user.username);

        res.redirect("/listing");

    }
);


// ========================================
// LOGOUT
// GET /logout
// ========================================

router.get("/logout", (req, res, next) => {

    req.logout((err) => {

        if (err) {
            return next(err);
        }

        console.log("User logged out");

        res.redirect("/listing");
    });

});


module.exports = router;