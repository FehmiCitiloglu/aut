import { JwtPayload } from 'jsonwebtoken';
import { Request, Response } from 'express';


declare global {
  interface User extends JwtPayload {
    username: string;
    password: string;
    email: string;
    createdAt: Date;
    updatedAt: Date;
  }

  interface CustomRequest extends Request {
    user?: User;
    streamKey?: string;
    body: {
      user: User;
      username: User["username"];
      password: User["password"];
      email: User["email"];
      createdAt: User["createdAt"];
      updatedAt: User["updatedAt"];
      streamKey: string;
      [key: string]: any;
    };
    headers: {
      authorization?: string;
      [key: string]: string | undefined;
    };
  }

  interface LoginRequestBody {
    username: string;
    password: string;
  }
}




export {
  User,
  CustomRequest,
  LoginRequestBody,
  JwtPayload,
  Request,
  Response,
  NextFunction,
  Express,
  Response as ExpressResponse,
  Request as ExpressRequest,
  NextFunction as ExpressNextFunction,
  Express as ExpressApp,
};