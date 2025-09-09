<template>
  <div class="service-page">
    <div class="page-header">
      <h1>Выбор услуги</h1>
      <router-link to="/" class="back-btn">← Назад</router-link>
    </div>

    <!-- Состояние загрузки -->
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Загрузка услуг...</p>
    </div>

    <!-- Состояние ошибки -->
    <div v-else-if="error" class="error-state">
      <p>❌ Ошибка при загрузке услуг</p>
      <p>{{ error }}</p>
      <button @click="fetchServices" class="retry-btn">Повторить попытку</button>
    </div>

    <!-- Успешная загрузка -->
    <div v-else class="services-list">
      <div v-for="service in services" :key="service.id" class="service-item"
        :class="{ selected: selectedService === service.id }" @click="selectService(service)">
        <h3>{{ service.title }}</h3>
        <p class="description">{{ service.description }}</p>
        <div class="service-details">
          <span class="price">{{ service.price }} ₽</span>
          <span class="duration">{{ service.duration }} мин</span>
        </div>
        <div v-if="selectedService === service.id" class="selected-badge">✓</div>
      </div>
    </div>
  </div>
  <!-- Кнопка продолжения -->
  <div v-if="!loading && !error" class="action-buttons">
    <button @click="continueToTime" :disabled="!selectedService" class="continue-btn">
      {{ selectedService ? 'Продолжить к выбору времени' : 'Выберите услугу' }}
    </button>
  </div>
</template>

<script>
import axios from 'axios'
import { api } from '@/services/axios'

export default {
  name: 'ServiceSelection',
  data() {
    return {
      loading: false,
      error: null,
      services: [],
      selectedService: null
    }
  },
  async mounted() {

    await this.fetchServices()

    // Восстанавливаем выбранную услугу при загрузке страницы
    const savedService = localStorage.getItem('selectedService')
    if (savedService) {
      const service = JSON.parse(savedService)
      this.selectedService = service.id
    }
  },
  methods: {
    async fetchServices() {
      this.loading = true
      this.error = null

      try {
        const response = await api.get('/services')
        this.services = response.data

      } catch (err) {
        console.error('Ошибка загрузки услуг:', err)
        this.error = 'Не удалось загрузить список услуг'
    
      } finally {
        this.loading = false
      }
    },

    selectService(service) {
      this.selectedService = service.id
      // Сохраняем выбранную услугу в localStorage
      localStorage.setItem('selectedService', JSON.stringify(service))
    },

    continueToTime() {
      if (this.selectedService) {
        // Переходим на страницу выбора времени
        this.$router.push('/service/time')
      }
    }
  }
}
</script>
<style scoped>
.service-page {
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

.back-btn {
  color: #3498db;
  text-decoration: none;
  font-weight: bold;
  padding: 10px 15px;
  border-radius: 5px;
  transition: background-color 0.3s ease;
}

.back-btn:hover {
  background-color: #ecf0f1;
}

/* Стили для состояний загрузки и ошибки */
.loading-state,
.error-state {
  text-align: center;
  padding: 60px 20px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-state {
  color: #e74c3c;
}

.retry-btn {
  padding: 10px 20px;
  background-color: #e74c3c;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  margin-top: 15px;
}

.retry-btn:hover {
  background-color: #c0392b;
}

/* Стили для списка услуг */
.services-list {
  display: grid;
  gap: 20px;
  margin-bottom: 40px;
}

.service-item {
  position: relative;
  padding: 25px;
  border: 2px solid #ddd;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: white;
}

.service-item:hover {
  border-color: #3498db;
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(52, 152, 219, 0.2);
}

.service-item.selected {
  border-color: #27ae60;
  background-color: #f8fff9;
}

.service-item h3 {
  color: #2c3e50;
  margin-bottom: 10px;
  font-size: 1.3em;
}

.description {
  color: #7f8c8d;
  margin-bottom: 15px;
  line-height: 1.5;
}

.service-details {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price {
  font-weight: bold;
  color: #27ae60;
  font-size: 1.2em;
}

.duration {
  color: #95a5a6;
  font-size: 0.9em;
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

/* Кнопка продолжения */
.action-buttons {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  padding: 20px;
  box-shadow: 0 -2px 10px rgba(0,0,0,0.1);
  text-align: center;
}

.continue-btn {
  padding: 15px 30px;
  background-color: #27ae60;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1.1em;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.continue-btn:hover:not(:disabled) {
  background-color: #229954;
}

.continue-btn:disabled {
  background-color: #bdc3c7;
  cursor: not-allowed;
}

/* Адаптивность */
@media (max-width: 768px) {
  .service-page {
    padding: 15px;
  }
  
  .page-header {
    flex-direction: column;
    gap: 15px;
    text-align: center;
  }
  
  .service-item {
    padding: 20px;
  }
  
  .service-details {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .action-buttons {
    padding: 15px;
  }
  
  .continue-btn {
    width: 100%;
    padding: 12px;
  }
}
</style>