// ===================== CONFIG =====================
// 'local'        -> data saved in the browser (Local Storage), nothing to install
// 'json-server'  -> data saved in db.json through a fake REST API (run: npm run server)
// 'sqlite'       -> data saved in server/greensip.sqlite (run: npm run server:sqlite)
// 'mongo'        -> data saved in MongoDB (run: npm run server:mongo, MongoDB must be running)
// The three server modes all use the same address below, so start only one of them at a time.
export const STORAGE_MODE = 'mongo';
export const API_URL = 'http://localhost:3001'
// ==================================================
