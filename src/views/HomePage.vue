<template>
  <div class="home-page">
    <header class="page-header">
      <h1>Запись на услугу онлайн</h1>
      <p class="subtitle">Выберите нужный пункт для продолжения</p>
    </header>

    <main class="page-content">
      <div class="navigation-buttons">
        <router-link to="/services" class="nav-button service-btn">
          <span class="btn-icon">📋</span>
          <span class="btn-text">Выбрать услугу</span>
          <span class="btn-arrow">→</span>
        </router-link>

        <router-link 
          to="/time" 
          class="nav-button time-btn"
          :class="{ disabled: !selectedService }"
        >
          <span class="btn-icon">⏰</span>
          <span class="btn-text">Выбрать время</span>
          <span class="btn-arrow">→</span>
        </router-link>
      </div>

      <!-- Текущая выбранная услуга -->
      <div v-if="selectedService" class="current-selection">
        <h3>Выбранная услуга:</h3>
        <div class="selected-service">
          <strong>{{ getSelectedServiceName() }}</strong>
          <button @click="clearSelection" class="clear-btn">✕</button>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const selectedService = ref(null)

// Загрузка выбранной услуги из localStorage
onMounted(() => {
  const savedService = localStorage.getItem('selectedService')
  if (savedService) {
    selectedService.value = JSON.parse(savedService)
  }
})

// Пример данных об услугах (в реальном приложении можно получать с API)
const services = [
  { id: 1, name: 'Стрижка', price: 1500 },
  { id: 2, name: 'Окрашивание', price: 3000 },
  { id: 3, name: 'Маникюр', price: 2000 }
]

const getSelectedServiceName = () => {
  if (!selectedService.value) return ''
  const service = services.find(s => s.id === selectedService.value.id)
  return service ? `${service.name} (${service.price} ₽)` : ''
}

const clearSelection = () => {
  selectedService.value = null
  localStorage.removeItem('selectedService')
}

// Блокировка перехода если услуга не выбрана
const handleTimeNavigation = (event) => {
  if (!selectedService.value) {
    event.preventDefault()
    alert('Сначала выберите услугу!')
  }
}
</script>

<style scoped>
.home-page {
  max-width: 600px;
  margin: 0 auto;
  padding: 40px 20px;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.page-header {
  text-align: center;
  margin-bottom: 60px;
  color: white;
}

.page-header h1 {
  font-size: 2.5em;
  margin-bottom: 10px;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}

.subtitle {
  font-size: 1.2em;
  opacity: 0.9;
}

.navigation-buttons {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 40px;
}

.nav-button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 25px 30px;
  background: white;
  border-radius: 15px;
  text-decoration: none;
  color: #333;
  font-size: 1.3em;
  font-weight: 600;
  box-shadow: 0 8px 25px rgba(0,0,0,0.15);
  transition: all 0.3s ease;
  border: 3px solid transparent;
}

.nav-button:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 35px rgba(0,0,0,0.2);
}

.service-btn:hover {
  border-color: #3498db;
  color: #3498db;
}

.time-btn:hover {
  border-color: #e74c3c;
  color: #e74c3c;
}

.nav-button.disabled {
  opacity: 0.6;
  cursor: not-allowed;
  background-color: #f8f9fa;
}

.nav-button.disabled:hover {
  transform: none;
  box-shadow: 0 8px 25px rgba(0,0,0,0.15);
  border-color: transparent;
  color: #333;
}

.btn-icon {
  font-size: 1.5em;
  margin-right: 15px;
}

.btn-text {
  flex-grow: 1;
  text-align: left;
}

.btn-arrow {
  font-size: 1.5em;
  opacity: 0.7;
}

.current-selection {
  background: white;
  padding: 20px;
  border-radius: 15px;
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

.current-selection h3 {
  margin: 0 0 15px 0;
  color: #2c3e50;
}

.selected-service {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #ecf0f1;
  border-radius: 10px;
  font-size: 1.1em;
}

.clear-btn {
  background: none;
  border: none;
  font-size: 1.2em;
  cursor: pointer;
  color: #e74c3c;
  padding: 5px;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.clear-btn:hover {
  background: #e74c3c;
  color: white;
}

@media (max-width: 768px) {
  .home-page {
    padding: 20px 15px;
  }
  
  .nav-button {
    padding: 20px;
    font-size: 1.1em;
  }
  
  .page-header h1 {
    font-size: 2em;
  }
}
</style>