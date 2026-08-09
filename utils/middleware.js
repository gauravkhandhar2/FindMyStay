const requireLogin = (req, res, next) => {
    if (!req.isAuthenticated()) {
        return res.redirect("/login");
    }

    next();
};

const requireHost = (req, res, next) => {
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

const requireGuest = (req, res, next) => {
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

const isLoggedIn = requireLogin;
const isHost = requireHost;
const isGuest = requireGuest;

module.exports = {
    isLoggedIn,
    isHost,
    isGuest,
    requireLogin,
    requireHost,
    requireGuest
};
