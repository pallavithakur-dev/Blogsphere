// Role Based Access Control
const authorize = (...roles) => {
    return (req, res, next) => {

        if (!req.user) {
            res.status(401);
            return next(new Error("Not authorized"));
        }

        if (!roles.includes(req.user.role)) {
            res.status(403);
            return next(new Error("You do not have permission to access this resource"));
        }

        next();
    };
};

module.exports = authorize;