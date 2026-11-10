import { getDb, newId, nowIso } from '../client';
import { Department } from '../../models/types';

export async function listDepartments(): Promise<Department[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<any>('SELECT * FROM departments ORDER BY name COLLATE NOCASE');
  return rows.map(rowToDepartment);
}

export async function getDepartment(id: string): Promise<Department | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<any>('SELECT * FROM departments WHERE id = ?', id);
  return row ? rowToDepartment(row) : null;
}

export async function findOrCreateDepartment(name: string): Promise<Department> {
  const trimmed = name.trim();
  const db = await getDb();
  const existing = await db.getFirstAsync<any>('SELECT * FROM departments WHERE name = ? COLLATE NOCASE', trimmed);
  if (existing) return rowToDepartment(existing);
  const id = newId();
  await db.runAsync('INSERT INTO departments (id, name, created_at) VALUES (?, ?, ?)', id, trimmed, nowIso());
  return { id, name: trimmed };
}

export async function renameDepartment(id: string, name: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE departments SET name = ? WHERE id = ?', name.trim(), id);
}

export async function deleteDepartment(id: string): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE contacts SET department_id = NULL WHERE department_id = ?', id);
    await db.runAsync('DELETE FROM departments WHERE id = ?', id);
  });
}

function rowToDepartment(row: any): Department {
  return { id: row.id, name: row.name };
}
