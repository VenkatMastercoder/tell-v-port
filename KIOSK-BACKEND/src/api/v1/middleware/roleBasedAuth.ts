import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../../../../prisma/client/prismaClient';
require("dotenv").config();

interface JwtPayload {
  cms_user_id?: string;
  user_id?: string;
  role?: string;
  iat?: number;
  exp?: number;
}


// Middleware to verify JWT Token
export const verifyNormalToken = (req: any, res: Response, next: NextFunction) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET || "key" as string);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(400).json({ message: 'Invalid token.' });
  }
};

// Middleware to check user role For App
// export const checkNormalRole = (roles: string[]) => {
//   return async (req: any, res: Response, next: NextFunction) => {
//     const user = await prisma.user.findUnique({
//       where: { user_id: req.user.user_id },
//     });

//     if (!user || !roles.includes(user.role)) {
//       return res.status(403).json({ message: 'Access denied. Insufficient permissions.' });
//     }

//     next();
//   };
// };

// Middleware to verify JWT Token for CMS users
export const verifyCMSToken = (req: any, res: Response, next: NextFunction) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  try {
    // Decode the token and cast it to JwtPayload type
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET || "key") as JwtPayload;
    
    // Assign cms_user_id or fallback to user_id, and attach the role to req.user
    req.user = {
      cms_user_id: decoded.cms_user_id || decoded.user_id,
      role: decoded.role // TypeScript now knows that role exists
    };

    next();
  } catch (err) {
    res.status(400).json({ message: 'Invalid token.' });
  }
};

// Middleware to check CMS user role
// export const checkCMSRole = (roles: string[]) => {
//   return async (req: any, res: Response, next: NextFunction) => {
//     const userId = req.user.cms_user_id;  // Use the correct identifier from the request

//     if (!userId) {
//       return res.status(400).json({ message: 'Invalid user.' });
//     }

//     const user = await prisma.cmsUser.findUnique({
//       where: { cms_user_id: userId },  // Query based on cms_user_id
//     });

//     if (!user || !roles.includes(user.role)) {
//       return res.status(403).json({ message: 'Access denied. Insufficient permissions.' });
//     }

//     next();
//   };
// };