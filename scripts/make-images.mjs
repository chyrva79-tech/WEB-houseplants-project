import sharp from 'sharp';
 
const ids = [
  'monstera',
  'sansevieria',
  'chlorophytum',
  'calathea',
  'ficus',
  'echeveria',
  'zamioculcas',
  'spathiphyllum',
  'nephrolepis',
  'areca',
  'saintpaulia',
  'peperomia',
];
 
const cardWidths = [320, 480, 640, 960];
const detailWidths = [480, 720];
 
async function crop(source, target, width, height) {
  await sharp(source)
    .rotate()
    .resize({ width, height, fit: 'cover', position: 'attention' })
    .webp({ quality: 78 })
    .toFile(target);
}
 
for (const id of ids) {
  const source = `images/${id}-800w.jpg`;
  for (const width of cardWidths) {
    await crop(source, `images/${id}-${width}.webp`, width, Math.round((width * 3) / 4));
  }
  for (const width of detailWidths) {
    await crop(source, `images/${id}-square-${width}.webp`, width, width);
    await crop(source, `images/${id}-portrait-${width}.webp`, width, Math.round((width * 4) / 3));
  }
  process.stdout.write(`${id}\n`);
}
 