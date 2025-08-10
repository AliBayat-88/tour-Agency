import { resolve } from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    base : './',
    rollupOptions: {
      input: {
        // صفحات در پوشه اصلی (Root)
        about: resolve(__dirname, 'about.html'),
        allTours: resolve(__dirname, 'allTours.html'),
        index: resolve(__dirname, 'index.html'),
        login: resolve(__dirname, 'login.html'),
        register: resolve(__dirname, 'register.html'),
        searchGlobal: resolve(__dirname, 'searchGlobal.html'),
        tourDetails: resolve(__dirname, 'tourDetails.html'),

        // صفحات در پوشه panelAdmin
        adminComment: resolve(__dirname, 'panelAdmin/comment.html'),
        adminEdit: resolve(__dirname, 'panelAdmin/editAdmin.html'),
        adminIndex: resolve(__dirname, 'panelAdmin/index.html'),
        adminUsers: resolve(__dirname, 'panelAdmin/users.html'),

        // صفحات در پوشه panelUser
        userComment: resolve(__dirname, 'panelUser/comment.html'),
        userEdit: resolve(__dirname, 'panelUser/editUserInfo.html'),
        userOrders: resolve(__dirname, 'panelUser/orders.html'),
      },
    },
  },
});