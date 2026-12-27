export class StorageError extends Error {
  constructor(message = "This form cannot save right now. Storage is not available.") {
    super(message);
    this.name = "StorageError";
  }
}

export async function putRecord<T>(collection: string, id: string, value: T): Promise<void> {
  void collection;
  void id;
  void value;
  throw new StorageError("This form cannot save right now. The database is not connected.");
}

export async function getRecord<T>(collection: string, id: string): Promise<T | null> {
  void collection;
  void id;
  return null;
}

export async function listRecords<T>(collection: string): Promise<T[]> {
  void collection;
  return [];
}
