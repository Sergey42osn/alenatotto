<template>
    <div class="time-selection">
        <div class="page-header">
            <h1 class="page-title">Выбор времени</h1>
            <button @click="$router.back()" class="back-btn">
                <i class="fas fa-arrow-left"></i> Назад
            </button>
        </div>

        <div class="dates-container">
            <h2 class="dates-title">Ближайшие даты</h2>
            <div class="dates-grid">
                <div class="date-square calendar" @click="showCalendar = !showCalendar">
                    <i class="fas fa-calendar-alt" style="font-size: 24px; color: #3498db;"></i>
                    <div class="date-weekday">Календарь</div>
                </div>
                <div v-for="(date, index) in quickDates" :key="index" class="date-square"
                    :class="{ active: selectedDate === date.date }" @click="selectDate(date.date)">
                    <div class="date-day">{{ date.day }}</div>
                    <div class="date-weekday">{{ date.weekday }}</div>
                </div>
            </div>
        </div>

        <div class="calendar-container" v-if="showCalendar">
            <div class="calendar-header">
                <h3 class="calendar-title">{{ calendarTitle }}</h3>
                <div class="calendar-nav">
                    <button class="calendar-nav-btn" @click="prevMonth">
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    <button class="calendar-nav-btn" @click="nextMonth">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            </div>
            <div class="calendar-grid">
                <div v-for="day in ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']" :key="day" class="calendar-weekday">
                    {{ day }}
                </div>
                <div v-for="day in calendarDays" :key="day.date" class="calendar-day" :class="{
                    'other-month': !day.isCurrentMonth,
                    'today': day.isToday,
                    'active': selectedDate === day.date,
                    'disabled': day.isPast
                }" @click="!day.isPast && selectDate(day.date)">
                    {{ day.day }}
                </div>
            </div>
        </div>

        <div class="times-container">
            <h2 class="times-title">Доступное время на {{ formattedSelectedDate }}</h2>

            <div v-if="loading" class="loading-state">
                <div class="spinner"></div>
                <p>Загрузка доступного времени...</p>
            </div>

            <div v-else-if="error" class="error-state">
                <p>Ошибка при загрузке времени</p>
                <button @click="fetchAvailableTimes" class="retry-btn">Повторить</button>
            </div>

            <div v-else class="times-grid">
                <div v-for="time in availableTimes" :key="time" class="time-slot"
                    :class="{ active: selectedTime === time, disabled: !isTimeAvailable(time) }"
                    @click="selectTime(time)">
                    {{ time }}
                </div>
            </div>
        </div>

        <button class="continue-btn" :disabled="!selectedTime" @click="confirmSelection">
            {{ selectedTime ? `Подтвердить запись на ${selectedTime}` : 'Выберите время' }}
        </button>
    </div>
</template>

<script>

import axios from 'axios'

export default {
    name: 'ServiceTimeSelection',
    data() {
        return {
            showCalendar: false,
            selectedDate: null,
            selectedTime: null,
            currentMonth: new Date(),
            availableTimes: [],
            loading: false,
            error: null,
            selectedService: null,
            timeAvailability: {}
        };
    },
    computed: {
        quickDates() {
            const dates = [];
            const today = new Date();

            for (let i = 0; i < 5; i++) {
                const date = new Date();
                date.setDate(today.getDate() + i);

                dates.push({
                    date: this.formatDate(date),
                    day: date.getDate(),
                    weekday: this.getWeekday(date)
                });
            }

            return dates;
        },
        calendarTitle() {
            return this.currentMonth.toLocaleDateString('ru-RU', {
                month: 'long',
                year: 'numeric'
            });
        },
        calendarDays() {
            const year = this.currentMonth.getFullYear();
            const month = this.currentMonth.getMonth();

            const firstDay = new Date(year, month, 1);
            const lastDay = new Date(year, month + 1, 0);

            const startDay = new Date(firstDay);
            startDay.setDate(firstDay.getDate() - (firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1));

            const endDay = new Date(lastDay);
            endDay.setDate(lastDay.getDate() + (7 - (lastDay.getDay() === 0 ? 7 : lastDay.getDay())));

            const days = [];
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            for (let d = new Date(startDay); d <= endDay; d.setDate(d.getDate() + 1)) {
                const date = new Date(d);
                const isCurrentMonth = date.getMonth() === month;
                const isToday = date.getTime() === today.getTime();
                const isPast = date < today && !isToday;

                days.push({
                    date: this.formatDate(date),
                    day: date.getDate(),
                    isCurrentMonth,
                    isToday,
                    isPast
                });
            }

            return days;
        },
        formattedSelectedDate() {
            if (!this.selectedDate) return 'выбранную дату';

            const date = new Date(this.selectedDate);
            return date.toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
        }
    },
    async mounted() {
        await this.loadSelectedService();

        if (this.quickDates.length > 0) {
            this.selectDate(this.quickDates[0].date);
        }
    },
    methods: {
        formatDate(date) {
            return date.toISOString().split('T')[0];
        },
        getWeekday(date) {
            return date.toLocaleDateString('ru-RU', { weekday: 'short' });
        },
        async selectDate(date) {
            this.selectedDate = date;
            this.selectedTime = null;
            await this.fetchAvailableTimes();
        },
        selectTime(time) {
            this.selectedTime = time;
        },
        async loadSelectedService() {
            try {
                const savedService = localStorage.getItem('selectedService');
                if (savedService) {
                    this.selectedService = JSON.parse(savedService);
                }
            } catch (error) {
                console.error('Ошибка загрузки услуги:', error);
            }
        },
        async fetchAvailableTimes() {
            this.loading = true;
            this.error = null;

            try {
                // Запрос к серверу для получения доступного времени
                const response = await axios.get(`http://localhost:3000/api/service/available-times`, {
                    params: {
                        date: this.selectedDate,
                        serviceId: this.selectedService.id
                    }
                });

                this.availableTimes = response.data.times || [];
            } catch (err) {
                this.error = 'Не удалось загрузить доступное время';
                console.error('Ошибка загрузки времени:', err);
            } finally {
                this.loading = false;
            }
        },
        async fetchTodaysAvailability() {
            try {
                const today = this.formatDate(new Date());
                const response = await axios.get(`http://localhost:3000/api/availability`, {
                    params: {
                        date: today,
                        serviceId: this.selectedService.id
                    }
                });

                this.timeAvailability[today] = response.data.times || [];
            } catch (error) {
                console.error('Ошибка загрузки доступности на сегодня:', error);
            }
        },
        prevMonth() {
            this.currentMonth = new Date(
                this.currentMonth.getFullYear(),
                this.currentMonth.getMonth() - 1,
                1
            );
        },
        nextMonth() {
            this.currentMonth = new Date(
                this.currentMonth.getFullYear(),
                this.currentMonth.getMonth() + 1,
                1
            );
        },
        goBack() {
            window.history.back();
        },
        confirmSelection() {
            if (this.selectedDate && this.selectedTime) {
                // Сохранение выбранного времени
                const appointment = {
                    service: this.selectedService,
                    date: this.selectedDate,
                    time: this.selectedTime
                };

                localStorage.setItem('appointment', JSON.stringify(appointment));

                alert(`Запись подтверждена на ${this.formattedSelectedDate} в ${this.selectedTime}`);
                // Здесь будет переход к следующему шагу
            }
        }
    }
}
</script>

<style scoped>
.time-selection {
    max-width: 800px;
    margin: 0 auto;
    background: white;
    border-radius: 12px;
    box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
    padding: 25px;
}

.page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30px;
    padding-bottom: 20px;
    border-bottom: 1px solid #eaeaea;
}

.page-title {
    font-size: 24px;
    color: #2c3e50;
    font-weight: 600;
}

.back-btn {
    display: flex;
    align-items: center;
    color: #3498db;
    text-decoration: none;
    font-weight: 500;
    padding: 8px 15px;
    border-radius: 6px;
    transition: all 0.3s ease;
    border: 1px solid #3498db;
    background: white;
    cursor: pointer;
}

.back-btn:hover {
    background-color: #3498db;
    color: white;
}

.dates-container {
    margin-bottom: 30px;
}

.dates-title {
    font-size: 18px;
    margin-bottom: 15px;
    color: #34495e;
    font-weight: 500;
}

.dates-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 12px;
}

.date-square {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 80px;
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s ease;
    background: white;
}

.date-square:hover {
    border-color: #3498db;
    transform: translateY(-2px);
}

.date-square.active {
    border-color: #3498db;
    background-color: #e8f4fd;
}

.date-square.calendar {
    background-color: #f8f9fa;
    border-style: dashed;
}

.date-day {
    font-size: 18px;
    font-weight: 600;
    color: #2c3e50;
}

.date-weekday {
    font-size: 14px;
    color: #7f8c8d;
    margin-top: 5px;
}

.calendar-container {
    margin-bottom: 30px;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    padding: 15px;
    background: white;
}

.calendar-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
}

.calendar-title {
    font-size: 18px;
    font-weight: 500;
    color: #2c3e50;
}

.calendar-nav {
    display: flex;
    gap: 10px;
}

.calendar-nav-btn {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f5f7fa;
    border: 1px solid #e0e0e0;
    cursor: pointer;
    transition: all 0.2s ease;
}

.calendar-nav-btn:hover {
    background: #3498db;
    color: white;
}

.calendar-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 8px;
}

.calendar-weekday {
    text-align: center;
    font-weight: 500;
    color: #7f8c8d;
    padding: 8px;
    font-size: 14px;
}

.calendar-day {
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.2s ease;
}

.calendar-day:hover {
    background: #e8f4fd;
}

.calendar-day.active {
    background: #3498db;
    color: white;
}

.calendar-day.other-month {
    color: #bdc3c7;
}

.calendar-day.disabled {
    color: #e0e0e0;
    cursor: not-allowed;
}

.calendar-day.today {
    border: 1px solid #3498db;
}

.times-container {
    margin-top: 30px;
}

.times-title {
    font-size: 18px;
    margin-bottom: 15px;
    color: #34495e;
    font-weight: 500;
}

.times-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: 12px;
}

.time-slot {
    padding: 12px;
    text-align: center;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s ease;
    background: white;
}

.time-slot:hover {
    border-color: #3498db;
    transform: translateY(-2px);
}

.time-slot.active {
    background: #3498db;
    color: white;
    border-color: #3498db;
}

.time-slot.disabled {
    color: #bdc3c7;
    cursor: not-allowed;
    background: #f9f9f9;
}

.loading-state,
.error-state {
    text-align: center;
    padding: 30px;
    color: #7f8c8d;
}

.spinner {
    width: 40px;
    height: 40px;
    border: 4px solid #f3f3f3;
    border-top: 4px solid #3498db;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto 15px;
}

@keyframes spin {
    0% {
        transform: rotate(0deg);
    }

    100% {
        transform: rotate(360deg);
    }
}

.continue-btn {
    display: block;
    width: 100%;
    padding: 15px;
    background: #27ae60;
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s ease;
    margin-top: 30px;
}

.continue-btn:hover:not(:disabled) {
    background: #219653;
    transform: translateY(-2px);
}

.continue-btn:disabled {
    background: #bdc3c7;
    cursor: not-allowed;
}

@media (max-width: 768px) {
    .dates-grid {
        grid-template-columns: repeat(3, 1fr);
    }

    .time-selection {
        padding: 15px;
    }
}

@media (max-width: 480px) {
    .dates-grid {
        grid-template-columns: repeat(2, 1fr);
    }

    .times-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}
</style>