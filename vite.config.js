import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import WindiCSS from 'vite-plugin-windicss'
import path from 'path'

export default defineConfig({
  plugins: [
    vue(),
    WindiCSS()
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  css: {
    postcss: {
      plugins: [
        require('postcss-mobile-forever')({
          viewportWidth: 375,
          maxDisplayWidth: 600
        })
      ]
    }
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    open: true
  }
})