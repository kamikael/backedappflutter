import prisma from "#lib/prisma";

export class ProfileService {

static async getProfile(userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        createdAt: true,
        disabledAt: true,
      },
    });

    if (!user) {
      const error = new Error("User not found");
      error.status = 404;
      throw error;
    }

    return user;
  }

static async updateProfile(userId, payload) {
  const allowedFields = ["firstName", "lastName"];
  const data = {};

  for (const key of allowedFields) {
    if (payload[key] !== undefined) {
      data[key] = payload[key];
    }
  }

  if (Object.keys(data).length === 0) {
    const error = new Error("No valid fields to update");
    error.status = 400;
    throw error;
  }

  return prisma.user.update({
    where: { id: userId },
    data,
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      disabledAt: true,
    },
  });
}

static async deleteAccount(userId) {
  return prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: {
        disabledAt: new Date(),
      },
    });

    await tx.refreshToken.updateMany({
      where: { userId },
      data: { revokedAt: new Date() },
    });

    return true;
  });
}


}