import { Contact as PhoneContact, ContactField, getPermissionsAsync, requestPermissionsAsync } from 'expo-contacts';
import { Contact as MTContact } from '../models/types';
import { getContact, updateContact } from '../db/repositories/contacts';

const DETAIL_FIELDS = [ContactField.GIVEN_NAME, ContactField.FAMILY_NAME, ContactField.PHONES, ContactField.EMAILS] as const;

async function ensurePermission(): Promise<boolean> {
  let perm = await getPermissionsAsync();
  if (!perm.granted) perm = await requestPermissionsAsync();
  return perm.granted;
}

/** Creates a matching contact on the phone. Returns its id, or null if permission was denied. */
export async function createOnPhone(input: {
  name: string | null;
  phone: string | null;
  email: string | null;
}): Promise<string | null> {
  if (!(await ensurePermission())) return null;
  const created = await PhoneContact.create({
    givenName: input.name || undefined,
    phones: input.phone ? [{ label: 'mobile', number: input.phone }] : undefined,
    emails: input.email ? [{ label: 'other', address: input.email }] : undefined,
  });
  return created.id;
}

/** Pushes this app's edits for a contact back to its linked phone contact, if it has one. */
export async function pushToPhone(phoneContactId: string, input: {
  name: string | null;
  phone: string | null;
  email: string | null;
}): Promise<void> {
  if (!(await ensurePermission())) return;
  try {
    await new PhoneContact(phoneContactId).patch({
      givenName: input.name,
      phones: input.phone ? [{ label: 'mobile', number: input.phone }] : [],
      emails: input.email ? [{ label: 'other', address: input.email }] : [],
    });
  } catch {
    // Phone contact may have been deleted independently; nothing to push to.
  }
}

export async function deleteFromPhone(phoneContactId: string): Promise<void> {
  if (!(await ensurePermission())) return;
  try {
    await new PhoneContact(phoneContactId).delete();
  } catch {
    // Already gone.
  }
}

/**
 * Pulls the latest name/phone/email from the phone for every contact in this app that's
 * linked to one, applying changes locally. If a linked phone contact no longer exists,
 * the link is cleared rather than deleting the local contact, meeting history stays intact.
 */
export async function pullPhoneChanges(linkedContacts: MTContact[]): Promise<{ updated: number; unlinked: number }> {
  if (linkedContacts.length === 0 || !(await ensurePermission())) return { updated: 0, unlinked: 0 };
  let updated = 0;
  let unlinked = 0;
  for (const local of linkedContacts) {
    if (!local.phoneContactId) continue;
    try {
      const details = await new PhoneContact(local.phoneContactId).getDetails(DETAIL_FIELDS);
      const name = [details.givenName, details.familyName].filter(Boolean).join(' ').trim() || local.name;
      const phone = details.phones?.[0]?.number ?? null;
      const email = details.emails?.[0]?.address ?? null;
      if (name !== local.name || phone !== local.phone1 || email !== local.email) {
        await updateContact(local.id, { name, phone1: phone, email });
        updated += 1;
      }
    } catch {
      // Phone contact is gone, unlink but keep the local record and its meeting history.
      await updateContact(local.id, { phoneContactId: null });
      unlinked += 1;
    }
  }
  return { updated, unlinked };
}
