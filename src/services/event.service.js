import prisma from "#lib/prisma";
import { emitEventCreated, emitEventUpdated } from '#lib/socket';

const eventInclude = {
  user: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
    },
  },
  participations: {
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
    orderBy: {
      joinedAt: "asc",
    },
  },
};

function formatEvent(event, currentUserId) {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    date: event.date,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
    creator: event.user,
    participants: event.participations.map((participation) => ({
      id: participation.user.id,
      firstName: participation.user.firstName,
      lastName: participation.user.lastName,
      email: participation.user.email,
      joinedAt: participation.joinedAt,
    })),
    participantsCount: event.participations.length,
    isParticipating: event.participations.some(
      (participation) => participation.userId === currentUserId,
    ),
  };
}

export async function listEvents(currentUserId) {
  const events = await prisma.event.findMany({
    include: eventInclude,
    orderBy: {
      date: "asc",
    },
  });

  return events.map((event) => formatEvent(event, currentUserId));
}

export async function createEvent(currentUserId, { title, description, date }) {
  const event = await prisma.event.create({
    data: {
      title,
      description,
      date: date ? new Date(date) : null,
      creatorId: currentUserId,
      participations: {
        create: {
          userId: currentUserId,
          joinedAt: new Date(),
        },
      },
    },
    include: eventInclude,
  });
  const formatted = formatEvent(event, currentUserId)
  emitEventCreated(formatted);
  return formatted;
}

export async function joinEvent(currentUserId, eventId) {
  const existingParticipation = await prisma.participation.findFirst({
    where: {
      eventId,
      userId: currentUserId,
    },
  });

  if (!existingParticipation) {
    await prisma.participation.create({
      data: {
        eventId,
        userId: currentUserId,
        joinedAt: new Date(),
      },
    });
  }

  const event = await prisma.event.findUniqueOrThrow({
    where: { id: eventId },
    include: eventInclude,
  });
  const formatted = formatEvent(event, currentUserId)
  emitEventUpdated(formatted);
  return formatted;
}

export async function leaveEvent(currentUserId, eventId) {
  await prisma.participation.deleteMany({
    where: {
      eventId,
      userId: currentUserId,
    },
  });

  const event = await prisma.event.findUniqueOrThrow({
    where: { id: eventId },
    include: eventInclude,
  });
  const formatted = formatEvent(event, currentUserId);
    emitEventUpdated(formatted)
  return formatted;
}
