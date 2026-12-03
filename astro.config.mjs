// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  // Российский хостинг reg.ru (Host-A). Зарубежные площадки не подошли:
  // Netlify/Vercel/Cloudflare заблокированы, а Render у Ольги открывался
  // только через VPN.
  site: 'https://ongorchakova-design.ru',
  integrations: [sitemap()],
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },
  build: {
    inlineStylesheets: 'auto',
  },
  vite: {
    build: {
      // Vite 8 по умолчанию собирает CSS под Safari 16.4+ и пишет медиазапросы
      // новым синтаксисом: (width<=1024px). Safari до 16.4 такой блок
      // пропускает целиком — на iPhone без обновлений (у Ольги 12-й, сайт
      // открывается из Telegram) мобильная вёрстка не включалась, и колонки
      // оставались десктопными (03.12.2026). С целью iOS 14 Lightning CSS
      // пишет привычное (max-width: 1024px) и сам ставит -webkit- префиксы.
      cssTarget: ['chrome87', 'edge88', 'firefox78', 'safari14', 'ios14'],
    },
  },
});
