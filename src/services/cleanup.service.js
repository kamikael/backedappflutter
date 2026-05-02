import prisma from "../lib/prisma.js";

export const cleanupExpiredTokens = async () => {
  try {
    await prisma.blacklistedAccessToken.deleteMany({
      where: { expiresAt: { lt: new Date() } }
    });
  } catch (error) {
    if (error?.code !== "P2021") {
      throw error;
    }
  }

  try {
    await prisma.refreshToken.deleteMany({
      where: { expiresAt: { lt: new Date() } }
    });
  } catch (error) {
    if (error?.code !== "P2021") {
      throw error;
    }
  }
};
