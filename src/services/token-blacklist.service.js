import prisma from "../lib/prisma.js";

export class TokenBlacklistService {
  static async blacklist(token, userId, expiresAt) {
    try {
      return await prisma.blacklistedAccessToken.create({
        data: {
          token,
          userId,
          expiresAt
        }
      });
    } catch (error) {
      if (error?.code === "P2021") {
        return null;
      }
      throw error;
    }
  }

  static async isBlacklisted(token) {
    try {
      const found = await prisma.blacklistedAccessToken.findUnique({
        where: { token }
      });

      return !!found;
    } catch (error) {
      if (error?.code === "P2021") {
        return false;
      }
      throw error;
    }
  }
}
