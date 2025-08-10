import { resolve } from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'), // صفحه اصلی شما
        productDetails: resolve(__dirname, 'tourDetails.html'), // صفحه جزئیات محصول
        // هر صفحه HTML دیگری که دارید را اینجا اضافه کنید
        // about: resolve(__dirname, 'about.html'),
      },
    },
  },
});