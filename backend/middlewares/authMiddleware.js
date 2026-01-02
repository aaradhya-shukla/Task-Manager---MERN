import jwt from "jsonwebtoken";
import User from "../models/User.js";

const protect = async (req, res, next) => {
  try {
    let token = req.headers.authorization;
    if (token && token.startsWith("Bearer")) {
      token = token.split(" ")[1];
      const { id } = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(id).select("-password");
      next();
    } else {
      res.status(401).json({
        success: false,
        message: "Not Authorized, no token!",
      });
    }
  } catch (error) {
    res.status(401).json({
      succes: false,
      message: "Token failed",
      error: error.message,
    });
  }
};

// middleware for admin access

const adminOnly = (req,res,next) => {
  if(req.user && req.user.role === 'admin') {
    next();
  }
  else{
    res.status(403).json({
      message: "Access denied, admin only!"
    })
  }
};

export { adminOnly, protect};
