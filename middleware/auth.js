const jwt = require('jsonwebtoken');
const config = require('config');

module.exports = function(req, res, next) {
    //Get token from header
    const token = req.header('x-auth-token');

    // check if token
    if(!token){
        return res.status(401).json({ msg: 'No token, authorization denied' });
    }

    // verify token
    try{
        const decoded = jwt.verify(token, config.get('jwtSecret'));
        req.sessionId = decoded._id;
        next();

    } catch (e)
    {
        if (e.name === 'TokenExpiredError' || e.name === 'JsonWebTokenError')
        {
            res.status(401).json({ errors: [{ msg: "Token is not valid", expiredFlag: true }] });
        } else
        {
            res.status(401).json({ errors: [{ msg: "Token Expired. Please Login Again." }] });
        }
    }
};