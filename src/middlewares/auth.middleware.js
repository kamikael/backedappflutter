import prisma from "#lib/prisma";
import { verifyToken } from "#lib/jwt";
import { TokenBlacklistService } from "../services/token-blacklist.service.js";

export const isAuthenticated = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const token = authHeader.split(" ")[1];

    if (await TokenBlacklistService.isBlacklisted(token)) {
      return res.status(401).json({ success: false, message: "Token revoked" });
    }

    let payload;
    try {
      payload = await verifyToken(token, "access");
    } catch (err) {
      return res.status(401).json({ success: false, message: "Invalid token" });
    }

    if (!payload?.sub) {
      return res.status(401).json({ success: false, message: "Invalid token payload" });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user) {
      return res.status(401).json({ success: false, message: "User not found" });
    }

    if (user.disabledAt) {
      return res.status(403).json({
        success: false,
        message: "Account is disabled",
      });
    }

    req.user = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
    };

    next();
  } catch (error) {
    next(error);
  }
};
