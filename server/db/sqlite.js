// ---------- SQLite store (file: server/greensip.sqlite, created automatically) ----------
import Database from 'better-sqlite3'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const FILE = process.env.SQLITE_FILE || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'greensip.sqlite')
const TEXT = ['product', 'item', 'size', 'usage', 'cap', 'color', 'finish', 'closure', 'engraving', 'logo', 'customer', 'email', 'createdAt']
const NUM = ['qty', 'unitPrice', 'total'] // unitPrice and total are in Indian rupees
const COLS = [...TEXT, ...NUM]
let db

// object -> row. Fields that are not columns are kept together in the "extra" JSON column.
const toRow = (o) => {
  const row = {}, extra = {}
  for (const c of COLS) row[c] = o[c] == null ? null : (NUM.includes(c) ? Number(o[c]) : String(o[c]))
  for (const [k, v] of Object.entries(o)) if (k !== 'id' && !COLS.includes(k)) extra[k] = v
  row.extra = Object.keys(extra).length ? JSON.stringify(extra) : null
  return row
}
// row -> object (empty columns are left out)
const fromRow = (r) => {
  const o = { id: Number(r.id) }
  for (const c of COLS) if (r[c] !== null && r[c] !== undefined) o[c] = r[c]
  return r.extra ? { ...o, ...JSON.parse(r.extra) } : o
}

export default {
  async init() {
    db = new Database(FILE)
    db.exec('PRAGMA journal_mode = WAL')
    db.exec(`CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product TEXT, item TEXT, size TEXT, usage TEXT, cap TEXT, color TEXT, finish TEXT, closure TEXT, engraving TEXT, logo TEXT,
      customer TEXT, email TEXT, createdAt TEXT,
      qty INTEGER DEFAULT 1, unitPrice REAL DEFAULT 0, total REAL DEFAULT 0,
      extra TEXT)`)
  },
  async list() { return db.prepare('SELECT * FROM orders ORDER BY id DESC').all().map(fromRow) },
  async create(o) {
    const row = toRow({ createdAt: new Date().toISOString(), ...o })
    const info = db.prepare(`INSERT INTO orders (${[...COLS, 'extra'].join(', ')}) VALUES (${[...COLS, 'extra'].map((c) => '@' + c).join(', ')})`).run(row)
    return fromRow(db.prepare('SELECT * FROM orders WHERE id = ?').get(Number(info.lastInsertRowid)))
  },
  async update(id, changes) {
    const cur = db.prepare('SELECT * FROM orders WHERE id = ?').get(Number(id))
    if (!cur) return null
    const { id: _ignore, ...rest } = changes
    const row = toRow({ ...fromRow(cur), ...rest })
    db.prepare(`UPDATE orders SET ${[...COLS, 'extra'].map((c) => `${c} = @${c}`).join(', ')} WHERE id = @id`).run({ ...row, id: Number(id) })
    return fromRow(db.prepare('SELECT * FROM orders WHERE id = ?').get(Number(id)))
  },
  async remove(id) { return db.prepare('DELETE FROM orders WHERE id = ?').run(Number(id)).changes > 0 },
}
