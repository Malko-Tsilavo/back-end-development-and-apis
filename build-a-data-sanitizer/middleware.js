
function inputCleaner(req, res, next) {
    if (req.body.username) {
        req.body.username = req.body.username.toLowerCase();
    }

    if (req.body.comment) {
        req.body.comment = req.body.comment.replace(/<[^>]*>/g, '');
    }

    next();
}

function inputValidator(req, res, next) {
    const username = String(req.body.username ?? '');

    if (username.length >= 3) {
        return next();
    }

    return res.redirect(
        '/form?error=Username%20must%20be%20at%20least%203%20characters.'
    );
}

export { inputCleaner, inputValidator };
