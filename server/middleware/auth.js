const jwt = require('jsonwebtoken');

// Checks the login token and stops the request if the user is not logged in
const protect = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'You must log in first' });
  }

  try {
    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Your login has expired, please log in again' });
  }
};

module.exports = protect;
