import jwt from "jsonwebtoken";
import { AppError } from "../middleware/errorHanding";

export const generateWebToken = async (user: any) => {
  try {
    const accessToken = jwt.sign({ user_id: user.user_id, role: user.role }, process.env.ACCESS_TOKEN || 'web-access-key', { expiresIn: '15m' });
    const refreshToken = jwt.sign({ user_id: user.user_id, role: user.role }, process.env.REFRESH_TOKEN || 'web-refresh-key', { expiresIn: '7d' });

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  } catch (error) {
    return error
  }
};

export const verifyWebRefreshToken = (refreshToken: string): any => {
  try {
    return jwt.verify(refreshToken, process.env.REFRESH_TOKEN || 'web-refresh-key');
  } catch (error) {
    throw new AppError('Invalid refresh token', 403);
  }
};

export const generateWebAccessToken = (payload: object): string => {
  try {
    return jwt.sign(payload, process.env.ACCESS_TOKEN || 'web-access-key', { expiresIn: '15m' });
  } catch (error) {
    throw new AppError('Error generating access token', 500);
  }
};

export const generateWebVerificationToken = (payload: object, secret: string): string => {
  try {
    return jwt.sign(payload, secret, { expiresIn: '15m' });
  } catch (error) {
    throw new AppError('Error generating verification token', 500);
  }
};

export const verifyWebActivationToken = (token: string, secret: string) => {
  try {
    return jwt.verify(token, secret);
  } catch (error) {
    throw new AppError('Invalid or mismatched token', 401);
  }
};

export const generateForgetPasswordToken = async (email: string, user: any) => {
  try {
    const jwtSecret = (process.env.JWT_SECRET || 'key') + user.password;
    const payload = {
      email,
      id: user.user_id,
    };
    return jwt.sign(payload, jwtSecret, { expiresIn: '15m' });
  } catch (error) {
    throw new AppError('Error generating forget password token', 500);
  }
};

export const verifyWebResetToken = (token: string, user: any) => {
  try {
    const jwtSecret = (process.env.JWT_SECRET || 'key') + user.password;
    return jwt.verify(token, jwtSecret);
  } catch (error) {
    throw new AppError('Invalid or expired token', 401);
  }
};

export const generateCMSToken = (payload: object) => {
  try {
    const accessToken = jwt.sign(payload, process.env.CMS_ACCESS_TOKEN || "cms-access-key", { expiresIn: '15m' });
    const refreshToken = jwt.sign(payload, process.env.CMS_REFRESH_TOKEN || "cms-refresh-key", { expiresIn: '7d' });

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  } catch (error) {
    throw new AppError("Failed to generate access token", 500);
  }
};

export const verifyCMSRefreshToken = (refreshToken: string): any => {
  try {
    return jwt.verify(refreshToken, process.env.CMS_REFRESH_TOKEN || 'cms-refresh-key');
  } catch (error) {
    throw new AppError('Invalid refresh token', 403);
  }
};

export const generateCMSAccessToken = (payload: object): string => {
  try {
    return jwt.sign(payload, process.env.CMS_ACCESS_TOKEN || 'key', { expiresIn: '15m' });
  } catch (error) {
    throw new AppError('Error generating access token', 500);
  }
};