// import { openDB } from 'idb';

// const DB_NAME = 'NepaliNotesDB';
// const STORE_NAME = 'daily_notes';

// export async function initDB() {
//   return openDB(DB_NAME, 1, {
//     upgrade(db) {
//       if (!db.objectStoreNames.contains(STORE_NAME)) {
//         db.createObjectStore(STORE_NAME, { keyPath: 'date' });
//       }
//     },
//   });
// }

// export async function saveNote(note) {
//   const db = await initDB();
//   await db.put(STORE_NAME, note);
// }

// export async function getNoteByDate(date) {
//   const db = await initDB();
//   return db.get(STORE_NAME, date);
// }

// export async function clearNotes() {
//   const db = await initDB();
//   await db.clear(STORE_NAME);
// }

import { openDB } from 'idb';

const DB_NAME = 'NepaliNotesDB';
const STORE_NAME = 'daily_notes';
const DB_VERSION = 1;

// ✅ Initialize DB
export async function initDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'date' });
      }
    },
  });
}

// ✅ Clear all notes (reset DB)
export async function clearNotes() {
  const db = await initDB();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  await tx.objectStore(STORE_NAME).clear();
  await tx.done;
}

// ✅ Export all notes to JSON file
export async function exportNotesToJSON() {
  const db = await initDB();
  const allNotes = await db.getAll(STORE_NAME);
  const json = JSON.stringify(allNotes, null, 2);

  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'notes_backup.json';
  a.click();
  URL.revokeObjectURL(url);
}

// ✅ Import notes from JSON (append only, no overwrite)
export async function importNotesFromJSON(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (!Array.isArray(data)) throw new Error('Invalid JSON format');

        const db = await initDB();
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);

        for (const note of data) {
          const existing = await store.get(note.date);
          if (!existing) {
            await store.put(note); // only add if not already in DB
          }
        }

        await tx.done;
        resolve(true);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
}
