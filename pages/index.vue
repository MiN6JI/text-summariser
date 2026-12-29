<template>
  <div class="min-h-screen">
    <div style="padding: 20px">
      <h3>LINKS</h3>
      <NuxtLink to="/">Home</NuxtLink>
      <NuxtLink to="/text-summary">Text Summary</NuxtLink>
      <NuxtLink to="/chat">Chat Here!</NuxtLink>
    </div>
    <form @submit.prevent="submit">
      <input label="Find Github username" type="text" v-model="name" />
      <button type="submit">Search</button>
    </form>

    <div>
      <h6>Display Username</h6>
      <div v-if="user">
        <p>{{ user }}</p>
        <img :src="user.avatar_url" alt="profile_img" width="50" height="50" />
        <p>id - {{ user.id }}</p>
        <p>{{ user.login }}</p>
        <p>{{ user.bio }}</p>
        <p>URL - {{ user.html_url }}</p>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref } from "vue";

const name = ref("");
const user = ref(null);

async function submit() {
  console.log(name.value);
  user.value = await $fetch(`https://api.github.com/users/${name.value}`);
  console.log(user.value);
}
</script>
