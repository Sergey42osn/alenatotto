<template>
  <div class="time-selection-page">
    <div class="page-header">
      <h1>Выбор времени</h1>
      <router-link to="/" class="back-btn">← Назад</router-link>
    </div>

    <div class="selected-service-info">
      <h2>Выбранная услуга:</h2>
      <p><strong>{{ currentService?.name }}</strong> - {{ currentService?.price }} ₽</p>
    </div>

    <div class="date-picker">
      <h3>Выберите дату:</h3>
      <input 
        type="date" 
        v-model="selectedDate" 
        :min="today"
        class="date-input"
      >
    </div>

    <div class="time-slots-container">
      <h3>Доступное время:</h3>
      <div class="time-slots-grid">
        <button 
          v-for="timeSlot in filteredTimeSlots" 
          :key="timeSlot"
          class="time-slot"
          :class="{ selected: selectedTime === timeSlot }"
          @click="selectTime(timeSlot)"
        >
          {{ timeSlot }}
        </button>
      </div>
    </div>

    <div class="action-buttons">
      <button @click="goBack" class="secondary-btn">Отмена</button>
      <button 
        @click="confirmTime" 
        class="primary-btn"
        :disabled="!selectedTime"
      >
        Подтвердить время
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const selectedDate = ref('')
const selectedTime = ref('')
const currentService = ref(null)

const timeSlots = [
  '09:00', '10:00', '11:00', '12:00', 
  '13:00', '14:00', '15:00', '16:00', 
  '17:00', '18:00', '19:00'
]

const today = new Date().toISOString().split('T')[0]

// Фильтрация временных слотов (можно добавить логику занятых слотов)
const filteredTimeSlots = computed(() => {
  return timeSlots
})

onMounted(() => {
  const savedService = localStorage.getItem('selectedService')
  if (savedService) {
    currentService.value = JSON.parse(savedService)
  } else {
    // Если услуга не выбрана, возвращаем на главную
    router.push('/')
  }
  
  selectedDate.value = today
})

const selectTime = (time) => {
  selectedTime.value = time
}

const confirmTime = () => {
  if (selectedTime.value) {
    alert(`Запись подтверждена!\nУслуга: ${currentService.value.name}\nДата: ${selectedDate.value}\nВремя: ${selectedTime.value}`)
    // Очищаем выбор и возвращаемся на главную
    localStorage.removeItem('selectedService')
    router.push('/')
  }
}

const goBack = () => {
  router.push('/')
}
</script>

<style scoped>
.time-selection-page {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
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

.selected-service-info {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 30px;
  border-left: 4px solid #3498db;
}

.selected-service-info h2 {
  margin: 0 0 10px 0;
  color: #2c3e50;
}

.date-picker {
  margin-bottom: 30px;
}

.date-picker h3 {
  margin-bottom: 10px;
  color: #2c3e50;
}

.date-input {
  padding: 12px;
  border: 2px solid #ddd;
  border-radius: 8px;
  font-size: 1.1em;
  width: 200px;
}

.time-slots-container h3 {
  margin-bottom: 15px;
  color: #2c3e50;
}

.time-slots-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 10px;
  margin-bottom: 40px;
}

.time-slot {
  padding: 15px;
  border: 2px solid #ddd;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1.1em;
}

.time-slot:hover {
  border-color: #3498db;
  background: #ecf0f1;
}

.time-slot.selected {
  border-color: #27ae60;
  background: #27ae60;
  color: white;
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