import { prisma } from '../config/prisma.js';

export function upsertGoogleUser({ googleSub, name, picture }) {
  return prisma.user.upsert({
    where: { googleSub },
    update: {
      name,
      picture: picture ?? null,
    },
    create: {
      googleSub,
      name,
      picture: picture ?? null,
    },
  });
}

export function findUserById(id) {
  return prisma.user.findUnique({
    where: { id },
  });
}
