import jwt from 'jsonwebtoken'

const secret = process.env.JWT_SECRET || "development-secret";

function authenticate(req, res, next) {
    const authHeader = req.headers.authorization
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'No token provided.' });
    }
    try {
        req.user = jwt.verify(token, secret)
        next()
    } catch (error) {
        return res.status(401).json({ error: "Invalid or expired token." })
    }
}

export { authenticate }