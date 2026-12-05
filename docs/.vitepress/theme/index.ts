import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { installTableResizing } from './table-resize'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ router }) {
    installTableResizing(router)
  },
} satisfies Theme
