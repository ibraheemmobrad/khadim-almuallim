import { defineConfig } from '@vite-pwa/assets-generator/config';

const BRAND_GREEN = '#1f7a5c';

export default defineConfig({
  images: ['public/favicon.svg'],
  preset: {
    transparent: { sizes: [192, 512], padding: 0 },
    maskable: { sizes: [512], padding: 0.1, resizeOptions: { background: BRAND_GREEN } },
    apple: { sizes: [180], padding: 0, resizeOptions: { background: BRAND_GREEN } },
    assetName: (type, size) => {
      const names = { transparent: 'pwa', maskable: 'maskable', apple: 'apple-touch-icon' };
      return `icons/${names[type]}-${String(size.width)}.png`;
    },
  },
});
