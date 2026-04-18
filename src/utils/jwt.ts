import jwt, { SignOptions } from 'jsonwebtoken';
import { config } from '../config/index.js';

export interface JwtPayload {
  userId: string;
  email: string;
}

export class JwtService {
  static sign(payload: JwtPayload): string {
    const options: SignOptions = {
      expiresIn: config.jwt.expiration as SignOptions['expiresIn'],
    };

    return jwt.sign(payload, config.jwt.secret, {
      ...options,
    });
  }

  static verify(token: string): JwtPayload {
    return jwt.verify(token, config.jwt.secret) as JwtPayload;
  }

  static decode(token: string): JwtPayload | null {
    try {
      return jwt.decode(token) as JwtPayload;
    } catch {
      return null;
    }
  }
}
