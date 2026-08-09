// ========================================
// LOGIN REQUIRED
// ========================================

const isLoggedIn = (req, res, next) => {

    if (!req.isAuthenticated()) {
        return res.redirect("/login");
    }

    next();
};


// ========================================
// HOST ONLY
// ========================================

const isHost = (req, res, next) => {

    console.log("========== HOST CHECK ==========");
    console.log("Authenticated:", req.isAuthenticated());
    console.log(
        "Username:",
        req.user ? req.user.username : "No user"
    );
    console.log(
        "Role:",
        req.user ? req.user.role : "No role"
    );
    console.log("================================");

    if (!req.isAuthenticated()) {
        return res.redirect("/login");
    }

    if (req.user.role !== "host") {
        return res.status(403).send(
            "Access denied. Host account required."
        );
    }

    next();
};


// ========================================
// GUEST ONLY
// ========================================

const isGuest = (req, res, next) => {

    if (!req.isAuthenticated()) {
        return res.redirect("/login");
    }

    if (req.user.role !== "guest") {
        return res.status(403).send(
            "Guest account required."
        );
    }

    next();
};


// ========================================
// EXPORT
// ========================================

module.exports = {
    isLoggedIn,
    isHost,
    isGuest
};