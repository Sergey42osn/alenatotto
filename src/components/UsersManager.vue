<template>
  <div class="users-container">
    <h2>Управление пользователями</h2>

    <!-- Форма добавления пользователя -->
    <div class="user-form">
      <h3>Добавить пользователя</h3>
      <form @submit.prevent="addUser">
        <input v-model="newUser.name" placeholder="Имя" required>
        <input v-model="newUser.email" type="email" placeholder="Email" required>
        <input v-model="newUser.phone" placeholder="Телефон">
        <button type="submit" :disabled="addingUser">
          {{ addingUser ? 'Добавление...' : 'Добавить' }}
        </button>
      </form>
    </div>

    <!-- Состояния загрузки и ошибок -->
    <div v-if="loading" class="loading">Загрузка пользователей...</div>
    <div v-if="error" class="error">Ошибка: {{ error }}</div>

    <!-- Список пользователей -->
    <div v-if="!loading && !error">
      <div v-if="users.length === 0" class="no-users">
        Пользователи не найдены
      </div>
      
      <div v-else class="users-list">
        <div v-for="user in users" :key="user.id" class="user-card">
          <div v-if="editingUser !== user.id">
            <h3>{{ user.name }}</h3>
            <p>Email: {{ user.email }}</p>
            <p>Телефон: {{ user.phone || 'Не указан' }}</p>
            <p>Создан: {{ formatDate(user.created_at) }}</p>
            
            <div class="user-actions">
              <button @click="startEdit(user)" class="edit-btn">Редактировать</button>
              <button @click="deleteUser(user.id)" class="delete-btn">Удалить</button>
            </div>
          </div>

          <!-- Форма редактирования -->
          <div v-else class="edit-form">
            <input v-model="editUserData.name" placeholder="Имя">
            <input v-model="editUserData.email" type="email" placeholder="Email">
            <input v-model="editUserData.phone" placeholder="Телефон">
            
            <div class="edit-actions">
              <button @click="updateUser(user.id)" :disabled="updatingUser">
                {{ updatingUser ? 'Сохранение...' : 'Сохранить' }}
              </button>
              <button @click="cancelEdit">Отмена</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { usersApi } from '../api/users.js';

const users = ref([]);
const loading = ref(false);
const error = ref(null);
const addingUser = ref(false);
const updatingUser = ref(false);
const editingUser = ref(null);

const newUser = ref({
  name: '',
  email: '',
  phone: ''
});

const editUserData = ref({
  name: '',
  email: '',
  phone: ''
});

const fetchUsers = async () => {
  loading.value = true;
  error.value = null;
  
  try {
    const response = await usersApi.getUsers();
    users.value = response.data;
  } catch (err) {
    error.value = err.response?.data?.message || 'Ошибка при загрузке пользователей';
  } finally {
    loading.value = false;
  }
};

const addUser = async () => {
  addingUser.value = true;
  try {
    const response = await usersApi.createUser(newUser.value);
    users.value.unshift(response.data);
    newUser.value = { name: '', email: '', phone: '' };
    error.value = null;
  } catch (err) {
    error.value = err.response?.data?.message || 'Ошибка при добавлении пользователя';
  } finally {
    addingUser.value = false;
  }
};

const updateUser = async (userId) => {
  updatingUser.value = true;
  try {
    const response = await usersApi.updateUser(userId, editUserData.value);
    
    const index = users.value.findIndex(user => user.id === userId);
    if (index !== -1) {
      users.value.splice(index, 1, response.data);
    }
    
    cancelEdit();
    error.value = null;
  } catch (err) {
    error.value = err.response?.data?.message || 'Ошибка при обновлении пользователя';
  } finally {
    updatingUser.value = false;
  }
};

const deleteUser = async (userId) => {
  if (!confirm('Вы уверены, что хотите удалить этого пользователя?')) {
    return;
  }

  try {
    await usersApi.deleteUser(userId);
    users.value = users.value.filter(user => user.id !== userId);
    error.value = null;
  } catch (err) {
    error.value = err.response?.data?.message || 'Ошибка при удалении пользователя';
  }
};

const startEdit = (user) => {
  editingUser.value = user.id;
  editUserData.value = { ...user };
};

const cancelEdit = () => {
  editingUser.value = null;
  editUserData.value = { name: '', email: '', phone: '' };
};

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('ru-RU');
};

onMounted(() => {
  fetchUsers();
});
</script>

<style scoped>
.users-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.user-form {
  margin-bottom: 30px;
  padding: 20px;
  background-color: #f5f5f5;
  border-radius: 8px;
}

.user-form input {
  display: block;
  width: 100%;
  padding: 10px;
  margin: 10px 0;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.user-card {
  border: 1px solid #ddd;
  padding: 20px;
  margin: 10px 0;
  border-radius: 8px;
  background-color: #fff;
}

.user-actions {
  margin-top: 15px;
}

.edit-btn, .delete-btn {
  padding: 5px 15px;
  margin-right: 10px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.edit-btn {
  background-color: #2196F3;
  color: white;
}

.delete-btn {
  background-color: #f44336;
  color: white;
}

.edit-form input {
  display: block;
  width: 100%;
  padding: 8px;
  margin: 5px 0;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.loading {
  color: #666;
  font-style: italic;
}

.error {
  color: #d32f2f;
  background-color: #ffebee;
  padding: 10px;
  border-radius: 4px;
  margin: 10px 0;
}

.no-users {
  color: #666;
  font-style: italic;
  text-align: center;
  padding: 20px;
}
</style>