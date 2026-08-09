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
    const cleanEmail = email.trim();

    if (!cleanUsername || !cleanEmail || !password) {
        return res.status(400).render("users/register", {
            error: "Please complete all required fields.",
            username: cleanUsername,
            email: cleanEmail,
            role: role === "host" ? "host" : "guest"
        });
    }

    if (!["guest", "host"].includes(role)) {
        return res.status(400).render("users/register", {
            error: "Please select a valid account type.",
            username: cleanUsername,
            email: cleanEmail,
            role: "guest"
        });
    }

    try {
        const existingUsername = await User.findOne({
            username: cleanUsername
        });

        if (existingUsername) {
            return res.status(400).render(
                "users/register",
                {
                    error: "That username is already in use.",
                    username: cleanUsername,
                    email: cleanEmail,
                    role
                }
            );
        }

        const existingEmail = await User.findOne({
            email: cleanEmail
        });

        if (existingEmail) {
            return res.status(400).render(
                "users/register",
                {
                    error: "That email address is already registered.",
                    username: cleanUsername,
                    email: cleanEmail,
                    role
                }
            );
        }

        const newUser = new User({
            username: cleanUsername,
            email: cleanEmail,
            role
        });

        const registeredUser = await User.register(
            newUser,
            password
        );

        req.login(registeredUser, (err) => {
            if (err) {
                return next(err);
            }

            res.redirect("/listing");
        });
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

router.get("/logout", (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }

        res.redirect("/listing");
    });
});

module.exports = router;