<template>
  <div class="service-selection-page">
    <div class="page-header">
      <h1>Выбор услуги</h1>
      <router-link to="/" class="back-btn">← Назад</router-link>
    </div>

    <div class="services-grid">
      <div 
        v-for="service in services" 
        :key="service.id"
        class="service-card"
        :class="{ selected: isSelected(service) }"
        @click="selectService(service)"
      >
        <h3>{{ service.name }}</h3>
        <p class="service-description">{{ service.description }}</p>
        <span class="service-price">{{ service.price }} ₽</span>
        <div v-if="isSelected(service)" class="selected-badge">✓</div>
      </div>
    </div>

    <div class="action-buttons">
      <button @click="goBack" class="secondary-btn">Отмена</button>
      <button 
        @click="confirmSelection" 
        class="primary-btn"
        :disabled="!selectedService"
      >
        Продолжить
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const selectedService = ref(null)

const services = [
  {
    id: 1,
    name: 'Стрижка',
    description: 'Мужская стрижка с укладкой',
    price: 1500,
    duration: '1 час'
  },
  {
    id: 2,
    name: 'Окрашивание',
    description: 'Окрашивание волос премиум-краской',
    price: 3000,
    duration: '2 часа'
  },
  {
    id: 3,
    name: 'Маникюр',
    description: 'Классический маникюр с покрытием',
    price: 2000,
    duration: '1.5 часа'
  }
]

const isSelected = (service) => {
  return selectedService.value?.id === service.id
}

const selectService = (service) => {
  selectedService.value = service
}

const confirmSelection = () => {
  if (selectedService.value) {
    localStorage.setItem('selectedService', JSON.stringify(selectedService.value))
    router.push('/')
  }
}

const goBack = () => {
  router.push('/')
}
</script>

<style scoped>
.service-selection-page {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
  padding-bottom: 20px;
  border-bottom: 2px solid #eee;
}

.page-header h1 {
  color: #2c3e50;
  margin: 0;
}

.back-btn {
  color: #3498db;
  text-decoration: none;
  font-weight: 600;
  padding: 10px 15px;
  border-radius: 8px;
  transition: background-color 0.3s ease;
}

.back-btn:hover {
  background-color: #ecf0f1;
}

.services-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.service-card {
  position: relative;
  padding: 25px;
  border: 2px solid #ddd;
  border-radius: 15px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: white;
}

.service-card:hover {
  border-color: #3498db;
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(52, 152, 219, 0.2);
}

.service-card.selected {
  border-color: #27ae60;
  background-color: #f8fff9;
}

.service-card h3 {
  color: #2c3e50;
  margin-bottom: 10px;
}

.service-description {
  color: #7f8c8d;
  margin-bottom: 15px;
  line-height: 1.5;
}

.service-price {
  font-weight: bold;
  color: #27ae60;
  font-size: 1.2em;
}

.selected-badge {
  position: absolute;
  top: 15px;
  right: 15px;
  width: 25px;
  height: 25px;
  background: #27ae60;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.action-buttons {
  display: flex;
  gap: 15px;
  justify-content: flex-end;
  padding-top: 20px;
  border-top: 2px solid #eee;
}

.primary-btn, .secondary-btn {
  padding: 15px 30px;
  border: none;
  border-radius: 10px;
  font-size: 1.1em;
  cursor: pointer;
  transition: all 0.3s ease;
}

.primary-btn {
  background-color: #27ae60;
  color: white;
}

.primary-btn:hover:not(:disabled) {
  background-color: #229954;
}

.primary-btn:disabled {
  background-color: #95a5a6;
  cursor: not-allowed;
}

.secondary-btn {
  background-color: #bdc3c7;
  color: #2c3e50;
}

.secondary-btn:hover {
  background-color: #95a5a6;
}
</style>