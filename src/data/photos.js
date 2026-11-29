// Finds any real photos you drop into src/assets/photos/ and returns them by name.
// Example: photoFor('glass-straw') returns the URL of glass-straw.jpg if it exists.
const files = import.meta.glob('../assets/photos/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' })
const PHOTOS = {}
Object.entries(files).forEach(([path, url]) => { PHOTOS[path.split('/').pop().replace(/\.\w+$/, '')] = url })
export const photoFor = (name) => PHOTOS[name]
