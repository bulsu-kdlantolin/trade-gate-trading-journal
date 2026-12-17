import { supabase } from './supabaseClient';

type Collection = 'trades' | 'strategies' | 'balance_adjustments';

const tableFor = (collection: Collection) => collection;

export async function loadCloudRecords<T extends { id: string }>(userId: string, collection: Collection): Promise<T[]> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.from(tableFor(collection)).select('id, payload').eq('user_id', userId);
  if (error) throw error;
  return (data ?? []).map((row) => row.payload as T);
}

export async function saveCloudRecords<T extends { id: string }>(userId: string, collection: Collection, records: T[], previousRecords: T[] = []): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const table = tableFor(collection);
  const rows = records.map((record) => ({ user_id: userId, id: record.id, payload: record }));

  if (rows.length > 0) {
    const { error } = await supabase.from(table).upsert(rows, { onConflict: 'user_id,id' });
    if (error) throw error;
  }

  const keep = new Set(records.map((record) => record.id));
  const removed = previousRecords.map((record) => record.id).filter((id) => !keep.has(id));
  if (removed.length > 0) {
    const { error } = await supabase.from(table).delete().eq('user_id', userId).in('id', removed);
    if (error) throw error;
  }
}

