const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Not authorized. Token is missing.",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Not authorized. Token is missing.",
      });
    }

    req.token = token;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Not authorized. Token is invalid or expired.",
    });
  }
};

module.exports = authMiddleware;
