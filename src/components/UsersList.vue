<template>
  <div>
    <h2>Users</h2>
    <div v-for="user in users" :key="user._id">
      {{ user.name }} - {{ user.email }}
    </div>
  </div>
</template>

<script>
import { api } from '@/services/axios'

export default {
    name: 'UsersList',
  data() {
    return {
      users: []
    }
  },
  async mounted() {
    try {
      const response = await api.get('/users');
      this.users = response.data;
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  }
}
</script>