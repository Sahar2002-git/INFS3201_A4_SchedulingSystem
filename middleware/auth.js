function auth(req, res, next) {

    if (req.cookies.sessionId) {

        res.cookie("sessionId",
            req.cookies.sessionId,
            { maxAge: 300000 }
        );

        next();
        return;
    }

    res.redirect("/login?msg=Please login first");
}

module.exports = auth;