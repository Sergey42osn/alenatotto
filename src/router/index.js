import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '@/views/HomePage.vue'
import ServiceSelection from '@/views/ServiceSelection.vue'
import TimeSelection from '@/views/TimeSelection.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomePage,
    meta: { title: 'Запись на услугу онлайн' }
  },
  {
    path: '/services',
    name: 'ServiceSelection',
    component: ServiceSelection,
    meta: { title: 'Выбор услуги' }
  },
  {
    path: '/time',
    name: 'TimeSelection',
    component: TimeSelection,
    meta: { title: 'Выбор времени' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Установка заголовков страниц
router.beforeEach((to, from, next) => {
  document.title = to.meta.title || 'Запись на услугу онлайн'
  next()
})

export default router