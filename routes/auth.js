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
        email: "",
        role: "guest"
    });

});


// ========================================
// REGISTER USER
// POST /register
// ========================================

router.post("/register", async (req, res, next) => {

    const {
        username,
        email,
        password,
        role
    } = req.body;

    console.log("========== REGISTRATION ==========");
    console.log("Username:", username);
    console.log("Email:", email);
    console.log("Selected role:", role);
    console.log("==================================");

    try {

        // Only allow valid roles
        if (role !== "guest" && role !== "host") {

            return res.status(400).render(
                "users/register",
                {
                    error: "Please select Guest or Host.",
                    username: username || "",
                    email: email || "",
                    role: "guest"
                }
            );

        }


        // ========================================
        // CREATE USER
        // ========================================

        const newUser = new User({
            username: username,
            email: email,
            role: role
        });


        console.log(
            "Creating user with role:",
            newUser.role
        );


        // ========================================
        // REGISTER WITH PASSPORT
        // ========================================

        const registeredUser =
            await User.register(
                newUser,
                password
            );


        console.log(
            "USER REGISTERED:",
            registeredUser.username
        );

        console.log(
            "SAVED ROLE:",
            registeredUser.role
        );


        // ========================================
        // LOGIN AUTOMATICALLY
        // ========================================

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

        console.log(
            "Registration error:",
            err.message
        );


        res.status(400).render(
            "users/register",
            {
                error:
                    "Username or email already exists. Please try another one.",

                username:
                    username || "",

                email:
                    email || "",

                role:
                    role === "host"
                        ? "host"
                        : "guest"
            }
        );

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

    passport.authenticate(
        "local",
        {
            failureRedirect: "/login"
        }
    ),

    (req, res) => {

        console.log(
            "User logged in:",
            req.user.username
        );

        console.log(
            "User role:",
            req.user.role
        );

        res.redirect("/listing");

    }
);


// ========================================
// LOGOUT
// GET /logout
// ========================================

router.get(
    "/logout",
    (req, res, next) => {

        req.logout((err) => {

            if (err) {
                return next(err);
            }

            console.log(
                "User logged out"
            );

            res.redirect("/listing");

        });

    }
);


// ========================================
// EXPORT
// ========================================

module.exports = router;