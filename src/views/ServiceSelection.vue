<template>
  <!-- остальной код без изменений -->

  <!-- Кнопка продолжения -->
  <div v-if="!loading && !error" class="action-buttons">
    <button 
      @click="continueToTime"
      :disabled="!selectedService"
      class="continue-btn"
    >
      {{ selectedService ? 'Продолжить к выбору времени' : 'Выберите услугу' }}
    </button>
  </div>
</template>

<script>
import axios from 'axios'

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
        const response = await axios.get('http://localhost:3000/api/services')
        this.services = response.data
        
      } catch (err) {
        console.error('Ошибка загрузки услуг:', err)
        this.error = 'Не удалось загрузить список услуг'
        // Можно добавить заглушечные данные для демонстрации
        this.services = this.getFallbackServices()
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
        this.$router.push('/time')
      }
    }
  }
}
</script>