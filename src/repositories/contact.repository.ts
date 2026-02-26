import { PrismaClient, Contact } from '@prisma/client';

import * as dotenv from 'dotenv';
dotenv.config();

const prisma = new PrismaClient();

export const findOverlappingContacts = async (email: string | null, phoneNumber: string | null): Promise<Contact[]> => {
  const conditions: any[] = [];
  if (email) conditions.push({ email });
  if (phoneNumber) conditions.push({ phoneNumber });

  if (conditions.length === 0) return [];

  return await prisma.contact.findMany({
    where: {
      OR: conditions,
    },
    orderBy: { createdAt: 'asc' },
  });
};

export const createPrimaryContact = async (email: string | null, phoneNumber: string | null): Promise<Contact> => {
  return await prisma.contact.create({
    data: {
      email,
      phoneNumber,
      linkPrecedence: 'primary',
    },
  });
};

export const createSecondaryContact = async (
  email: string | null,
  phoneNumber: string | null,
  linkedId: number
): Promise<Contact> => {
  return await prisma.contact.create({
    data: {
      email,
      phoneNumber,
      linkedId,
      linkPrecedence: 'secondary',
    },
  });
};

export const updateToSecondary = async (contactId: number, linkedId: number): Promise<Contact> => {
  return await prisma.contact.update({
    where: { id: contactId },
    data: {
      linkedId,
      linkPrecedence: 'secondary',
    },
  });
};

export const getCluster = async (primaryId: number): Promise<Contact[]> => {
  return await prisma.contact.findMany({
    where: {
      OR: [
        { id: primaryId },
        { linkedId: primaryId }
      ]
    },
    orderBy: { createdAt: 'asc' }
  });
};

export const updateLinkedId = async (oldPrimaryId: number, newPrimaryId: number): Promise<void> => {
    await prisma.contact.updateMany({
        where: { linkedId: oldPrimaryId },
        data: { linkedId: newPrimaryId }
    });
};
