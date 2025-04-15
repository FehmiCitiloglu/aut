
import * as jwt from 'jsonwebtoken';

import { NextFunction } from 'express';

import type { User } from './types/global';


export function authenticate(req: any , res: any, next: NextFunction) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });

  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not defined in the environment variables");
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (typeof decoded === 'object' && decoded !== null) {
      req.user = decoded as User;
    } else {
      throw new Error("Decoded token is not of the expected type");
    }
    next();
  } catch (err) {
    res.status(403).json({ message: "Invalid token" });
  }
};

export const generateToken = (username: string) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in the environment variables");
  }
  return jwt.sign({ username }, process.env.JWT_SECRET, { expiresIn: '1h' });
};
