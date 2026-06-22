import * as SQLite from 'expo-sqlite';

// 条目类型
export type EntryType = 'word' | 'sentence';

// 条目数据结构
export interface Entry {
  id: number;
  content: string;       // 原始内容
  translation: string;   // 翻译内容
  level: number;         // 熟练度等级 1-5
  type: EntryType;       // 条目类型
  createdAt: number;     // 创建时间戳
  updatedAt: number;     // 最后修改时间戳
}

const DB_NAME = 'wordbook.db';
const DB_VERSION = 1;

// 数据库版本迁移
async function migrateDb(db: SQLite.SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS db_meta (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  const row = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM db_meta WHERE key = 'version'"
  );
  const currentVersion = row ? parseInt(row.value, 10) : 0;

  if (currentVersion < DB_VERSION) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS entries (
        id        INTEGER PRIMARY KEY AUTOINCREMENT,
        content   TEXT    NOT NULL,
        translation TEXT  NOT NULL,
        level     INTEGER NOT NULL DEFAULT 1,
        type      TEXT    NOT NULL DEFAULT 'word',
        createdAt INTEGER NOT NULL,
        updatedAt INTEGER NOT NULL
      );
    `);
    await db.runAsync(
      "INSERT OR REPLACE INTO db_meta (key, value) VALUES ('version', ?)",
      [String(DB_VERSION)]
    );
  }
}

// 数据库初始化 Promise，确保只初始化一次
const dbReady = SQLite.openDatabaseAsync(DB_NAME).then(async (db) => {
  await migrateDb(db);
  return db;
});

// 获取所有条目（按熟练度升序，同级按修改时间降序）
export async function getAllEntries(): Promise<Entry[]> {
  const db = await dbReady;
  return db.getAllAsync<Entry>(
    'SELECT * FROM entries ORDER BY level ASC, updatedAt DESC'
  );
}

// 搜索条目
export async function searchEntries(keyword: string): Promise<Entry[]> {
  const db = await dbReady;
  const q = `%${keyword}%`;
  return db.getAllAsync<Entry>(
    'SELECT * FROM entries WHERE content LIKE ? OR translation LIKE ? ORDER BY level ASC, updatedAt DESC',
    [q, q]
  );
}

// 添加条目
export async function addEntry(
  content: string,
  translation: string,
  level: number,
  type: EntryType
): Promise<void> {
  const db = await dbReady;
  const now = Date.now();
  await db.runAsync(
    'INSERT INTO entries (content, translation, level, type, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)',
    [content, translation, level, type, now, now]
  );
}

// 更新条目
export async function updateEntry(
  id: number,
  content: string,
  translation: string,
  level: number
): Promise<void> {
  const db = await dbReady;
  const now = Date.now();
  await db.runAsync(
    'UPDATE entries SET content = ?, translation = ?, level = ?, updatedAt = ? WHERE id = ?',
    [content, translation, level, now, id]
  );
}

// 删除条目
export async function deleteEntry(id: number): Promise<void> {
  const db = await dbReady;
  await db.runAsync('DELETE FROM entries WHERE id = ?', [id]);
}

// 根据 id 获取单条条目
export async function getEntryById(id: number): Promise<Entry | null> {
  const db = await dbReady;
  return db.getFirstAsync<Entry>('SELECT * FROM entries WHERE id = ?', [id]);
}
