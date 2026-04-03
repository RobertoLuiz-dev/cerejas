import sharp from "sharp";

const width = 1200;
const height = 760;

const accents = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="g1" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(220 140) rotate(35) scale(320 220)">
      <stop offset="0" stop-color="#f8d8e4" stop-opacity="0.85"/>
      <stop offset="1" stop-color="#f6ecef" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="g2" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(980 620) rotate(25) scale(340 240)">
      <stop offset="0" stop-color="#f3d3df" stop-opacity="0.7"/>
      <stop offset="1" stop-color="#f6ecef" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g1)"/>
  <rect width="100%" height="100%" fill="url(#g2)"/>
</svg>`;

const base = sharp({
  create: {
    width,
    height,
    channels: 3,
    background: "#f6ecef",
  },
});

const logo = await sharp("public/logo-cerejas.svg").resize({ width: 760 }).png().toBuffer();

await base
  .composite([
    { input: Buffer.from(accents), top: 0, left: 0 },
    { input: logo, gravity: "center", blend: "over", opacity: 0.16 },
  ])
  .jpeg({ quality: 92, chromaSubsampling: "4:4:4" })
  .toFile("public/logo-base.jpeg");

const meta = await sharp("public/logo-base.jpeg").metadata();
console.log(`logo-base.jpeg updated to ${meta.width}x${meta.height} (${meta.format})`);