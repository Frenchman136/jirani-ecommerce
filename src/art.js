const files = import.meta.glob('./assets/art/*.webp', { eager: true, query: '?url', import: 'default' })
export const art = (name) => files[`./assets/art/${name}.webp`] || files['./assets/art/parcel.webp']
