function readHeader(req, res, next) {
    const userHeader = req.get('x-user');

    if (!userHeader) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    req.user = JSON.parse(userHeader);
    next();
}

module.exports={
    readHeader
}