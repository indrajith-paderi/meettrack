const DRIVE_FILES_URL = 'https://www.googleapis.com/drive/v3/files';
const DRIVE_UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files';
const BACKUP_FILENAME = 'meettrack-backup.json';

async function authedFetch(accessToken: string, url: string, init?: RequestInit) {
  const res = await fetch(url, {
    ...init,
    headers: { ...(init?.headers ?? {}), Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Drive API error ${res.status}: ${text}`);
  }
  return res;
}

async function findBackupFileId(accessToken: string): Promise<string | null> {
  const params = new URLSearchParams({
    spaces: 'appDataFolder',
    q: `name = '${BACKUP_FILENAME}'`,
    fields: 'files(id, modifiedTime)',
  });
  const res = await authedFetch(accessToken, `${DRIVE_FILES_URL}?${params.toString()}`);
  const json = await res.json();
  return json.files?.[0]?.id ?? null;
}

export async function uploadBackupJson(accessToken: string, jsonString: string): Promise<void> {
  const existingId = await findBackupFileId(accessToken);
  const metadata = existingId
    ? { name: BACKUP_FILENAME }
    : { name: BACKUP_FILENAME, parents: ['appDataFolder'] };

  const boundary = 'meettrack_backup_boundary';
  const body =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: application/json\r\n\r\n` +
    `${jsonString}\r\n` +
    `--${boundary}--`;

  const url = existingId
    ? `${DRIVE_UPLOAD_URL}/${existingId}?uploadType=multipart`
    : `${DRIVE_UPLOAD_URL}?uploadType=multipart`;

  await authedFetch(accessToken, url, {
    method: existingId ? 'PATCH' : 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
    body,
  });
}

export async function downloadBackupJson(accessToken: string): Promise<string | null> {
  const fileId = await findBackupFileId(accessToken);
  if (!fileId) return null;
  const res = await authedFetch(accessToken, `${DRIVE_FILES_URL}/${fileId}?alt=media`);
  return res.text();
}

export async function hasExistingBackup(accessToken: string): Promise<boolean> {
  return (await findBackupFileId(accessToken)) !== null;
}
