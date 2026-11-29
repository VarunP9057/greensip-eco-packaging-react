// The four CRUD routes. They work the same for SQLite and MongoDB because both stores expose
// list / create / update / remove. Every route returns JSON (or 204 for delete).
export const makeHandlers = (store) => {
  const wrap = (fn) => async (req, res) => {
    try { await fn(req, res) } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }) }
  }
  return {
    list: wrap(async (req, res) => res.json(await store.list())),
    create: wrap(async (req, res) => res.status(201).json(await store.create(req.body || {}))),
    update: wrap(async (req, res) => {
      const order = await store.update(req.params.id, req.body || {})
      return order ? res.json(order) : res.status(404).json({ error: 'Not found' })
    }),
    remove: wrap(async (req, res) => {
      const ok = await store.remove(req.params.id)
      return ok ? res.status(204).end() : res.status(404).json({ error: 'Not found' })
    }),
  }
}
