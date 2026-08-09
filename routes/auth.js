const express = require("express");
const router = express.Router();

const passport = require("passport");
const User = require("../models/user");

// ========================================
// REGISTER PAGE
// ========================================

router.get("/register", (req, res) => {
    res.render("users/register", {
        error: null,
        username: "",
        email: "",
        role: "guest"
    });
});

// ========================================
// REGISTER USER
// ========================================

router.post("/register", async (req, res, next) => {
    const {
        username = "",
        email = "",
        password = "",
        role = "guest"
    } = req.body;

    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    const renderRegisterError = (
        message,
        statusCode = 400
    ) => {
        return res.status(statusCode).render(
            "users/register",
            {
                error: message,
                username: cleanUsername,
                email: cleanEmail,
                role: role === "host" ? "host" : "guest"
            }
        );
    };

    // Basic validation
    if (
        !cleanUsername ||
        !cleanEmail ||
        !password
    ) {
        return renderRegisterError(
            "Please complete all required fields."
        );
    }

    // Username validation
    if (cleanUsername.length < 3) {
        return renderRegisterError(
            "Username must be at least 3 characters long."
        );
    }

    // Password validation
    if (password.length < 6) {
        return renderRegisterError(
            "Password must be at least 6 characters long."
        );
    }

    // Email validation
    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
        return renderRegisterError(
            "Please enter a valid email address."
        );
    }

    // Role validation
    if (!["guest", "host"].includes(role)) {
        return renderRegisterError(
            "Please select a valid account type."
        );
    }

    try {
        // Check username
        const existingUsername =
            await User.findOne({
                username: cleanUsername
            });

        if (existingUsername) {
            return renderRegisterError(
                "That username is already in use."
            );
        }

        // Check email
        const existingEmail =
            await User.findOne({
                email: cleanEmail
            });

        if (existingEmail) {
            return renderRegisterError(
                "That email address is already registered."
            );
        }

        // Create user
        const newUser = new User({
            username: cleanUsername,
            email: cleanEmail,
            role
        });

        // Passport Local Mongoose
        const registeredUser =
            await User.register(
                newUser,
                password
            );

        // Login after registration
        req.login(
            registeredUser,
            (err) => {
                if (err) {
                    return next(err);
                }

                res.redirect("/listing");
            }
        );
    } catch (err) {
        next(err);
    }
});

// ========================================
// LOGIN PAGE
// ========================================

router.get("/login", (req, res) => {
    res.render("users/login", {
        error: null
    });
});

// ========================================
// LOGIN
// ========================================

router.post(
    "/login",
    passport.authenticate("local", {
        failureRedirect: "/login"
    }),
    (req, res) => {
        res.redirect("/listing");
    }
);

// ========================================
// LOGOUT
// ========================================

router.get(
    "/logout",
    (req, res, next) => {
        req.logout((err) => {
            if (err) {
                return next(err);
            }

            res.redirect("/listing");
        });
    }
);

module.exports = router;