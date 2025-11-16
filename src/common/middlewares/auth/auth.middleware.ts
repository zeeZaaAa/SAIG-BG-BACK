import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  private excludedPaths = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/verify-email'];

  use(req: Request, res: Response, next: NextFunction) {
    const path = req.originalUrl.toLowerCase();
    console.log(path)
    if (this.excludedPaths.some(p => path.startsWith(p))) return next();

    const authHeader = req.headers['authorization'];
    if (!authHeader) throw new UnauthorizedException('Missing Authorization header');

    const token = authHeader.split(' ')[1]; 
    if (!token) throw new UnauthorizedException('Missing token');

    try {
      const secret = process.env.JWTSECRET_ACCESS || 'secret';
      const payload = jwt.verify(token, secret);
      req['user'] = payload;
      next();
    } catch (err) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
