function authorizeModification(req, res, next) {
    if (req.user.role ===  "child" && Number(req.params.userId) !== Number(req.user.id)) {
        return res.status(403).json({ "error": "Access denied" })
    }
    next();
}

export { authorizeModification }