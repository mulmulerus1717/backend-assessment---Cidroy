import { User } from '@prisma/client';
import { prisma } from '../utils/prisma';
import { hashPassword, comparePassword } from '../utils/password';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { AppError } from '../utils/AppError';

export class AuthService {
  async register(data: any): Promise<Omit<User, 'password'>> {
    const { email, password, firstName, lastName, role = 'STAFF' } = data;

    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      throw new AppError('Email already registered', 409);
    }

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
        role
      }
    });

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async login(data: any) {
    const { email, password } = data;

    const user = await prisma.user.findUnique({
      where: { email, isActive: true }
    });

    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    const payload = { id: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // Delete old refresh tokens for this user (cleanup)
    await prisma.refreshToken.deleteMany({
      where: { userId: user.id }
    });

    // Create new refresh token
    const newToken = await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    });

    console.log('✅ Refresh token created:', newToken.id);

    const { password: _, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, accessToken, refreshToken };
  }

  async refresh(refreshToken: string) {
    try {
      console.log('🔄 Refresh attempt started');
      console.log('Token received:', refreshToken.substring(0, 50) + '...');
      
      // 1. Verify the refresh token
      let payload;
      try {
        payload = verifyRefreshToken(refreshToken);
        console.log('✅ Token verified for user:', payload.id);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error('❌ Token verification failed:', errorMessage);
        throw new AppError('Invalid refresh token: ' + errorMessage, 401);
      }

      // 2. Check if token exists in database
      const storedToken = await prisma.refreshToken.findFirst({
        where: { 
          token: refreshToken,
          userId: payload.id
        }
      });

      if (!storedToken) {
        console.error('❌ Token not found in database for user:', payload.id);
        
        // Debug: Check if any tokens exist for this user
        const allTokens = await prisma.refreshToken.findMany({
          where: { userId: payload.id }
        });
        console.log('📦 Tokens in DB for user:', allTokens.length);
        
        throw new AppError('Refresh token not found', 401);
      }

      console.log('📦 Stored token found:', { 
        id: storedToken.id, 
        revoked: storedToken.revoked,
        expiresAt: storedToken.expiresAt 
      });

      // 3. Check if token is revoked
      if (storedToken.revoked) {
        console.error('❌ Token has been revoked');
        throw new AppError('Refresh token has been revoked', 401);
      }

      // 4. Check if token is expired
      if (storedToken.expiresAt < new Date()) {
        console.error('❌ Token has expired');
        throw new AppError('Refresh token has expired', 401);
      }

      // 5. Revoke the old token
      await prisma.refreshToken.update({
        where: { id: storedToken.id },
        data: { revoked: true }
      });
      console.log('✅ Old token revoked');

      // 6. Generate new tokens
      const newPayload = { 
        id: payload.id, 
        email: payload.email, 
        role: payload.role 
      };
      
      const newAccessToken = generateAccessToken(newPayload);
      const newRefreshToken = generateRefreshToken(newPayload);
      console.log('✅ New tokens generated');

      // 7. Save the new refresh token
      await prisma.refreshToken.create({
        data: {
          token: newRefreshToken,
          userId: payload.id,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        }
      });
      console.log('✅ New refresh token saved');

      return { 
        accessToken: newAccessToken, 
        refreshToken: newRefreshToken 
      };
      
    } catch (error) {
      console.error('❌ Refresh error:', error);
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Failed to refresh token: ' + (error as Error).message, 500);
    }
  }

  async logout(refreshToken: string) {
    await prisma.refreshToken.updateMany({
      where: { token: refreshToken },
      data: { revoked: true }
    });
  }
}

export const authService = new AuthService();