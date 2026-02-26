import {
  findOverlappingContacts,
  createPrimaryContact,
  createSecondaryContact,
  updateToSecondary,
  getCluster,
  updateLinkedId
} from '../repositories/contact.repository';

export const reconcileIdentity = async (params: { email: string | null; phoneNumber: string | null }) => {
  const { email, phoneNumber } = params;

  // 1. Find existing overlapping contacts
  const existingContacts = await findOverlappingContacts(email, phoneNumber);

  // 2. If no contacts exist, create a new primary contact
  if (existingContacts.length === 0) {
    const newContact = await createPrimaryContact(email, phoneNumber);
    return formatResponse(newContact.id, [newContact]);
  }

  // 3. Separate primaries and secondaries
  const primaries = existingContacts.filter(c => c.linkPrecedence === 'primary');
  const primaryIdToLink = primaries.length > 0
    ? primaries[0]!.id // Oldest primary (since ordered by createdAt asc)
    : existingContacts[0]!.linkedId!; // Fallback if somehow only secondaries returned (should trace to primary)

  // 4. Check if the incoming request has NEW information
  const hasNewEmail = email && !existingContacts.some(c => c.email === email);
  const hasNewPhone = phoneNumber && !existingContacts.some(c => c.phoneNumber === phoneNumber);

  if (hasNewEmail || hasNewPhone) {
    // Create new secondary contact linked to the oldest primary
    await createSecondaryContact(email, phoneNumber, primaryIdToLink);
  }

  // 5. Handle multiple primary clusters (e.g., matching different records that were separate)
  if (primaries.length > 1) {
    const oldestPrimary = primaries[0]!;
    for (let i = 1; i < primaries.length; i++) {
        const newerPrimary = primaries[i]!;
        // Turn the newer primary into a secondary of the oldest primary
        await updateToSecondary(newerPrimary.id, oldestPrimary.id);
        // And update all its previous secondaries to point to the new oldest primary
        await updateLinkedId(newerPrimary.id, oldestPrimary.id);
    }
  }

  // 6. Fetch the final consolidated cluster
  const cluster = await getCluster(primaryIdToLink);
  return formatResponse(primaryIdToLink, cluster);
};

const formatResponse = (primaryContactId: number, cluster: any[]) => {
  const emails = new Set<string>();
  const phoneNumbers = new Set<string>();
  const secondaryContactIds: number[] = [];

  // Ensure primary contact info is first
  const primary = cluster.find(c => c.id === primaryContactId);
  if (primary) {
    if (primary.email) emails.add(primary.email);
    if (primary.phoneNumber) phoneNumbers.add(primary.phoneNumber);
  }

  // Add the rest
  for (const contact of cluster) {
    if (contact.email) emails.add(contact.email);
    if (contact.phoneNumber) phoneNumbers.add(contact.phoneNumber);
    if (contact.linkPrecedence === 'secondary') {
      secondaryContactIds.push(contact.id);
    }
  }

  return {
    primaryContatctId: primaryContactId,
    emails: Array.from(emails),
    phoneNumbers: Array.from(phoneNumbers),
    secondaryContactIds,
  };
};
