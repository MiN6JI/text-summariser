<template>
  <div style="padding: 20px">
    <h3>LINKS</h3>
    <NuxtLink to="/">Home</NuxtLink>
    <NuxtLink to="/text-summary">Text Summary</NuxtLink>
  </div>
  <div>
    <h2>Text Summariser</h2>
    <form @submit.prevent="submit">
      <textarea placeholder="Paste the information here!" v-model="summary" />
      <div><button type="submit">Summarise</button></div>
    </form>

    <div v-if="answer">
      <h3>Answer</h3>
      <div style="white-space: pre-wrap">
        {{ answer }}
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref } from "vue";

const summary = ref("");
const answer = ref(null);

async function submit() {
  if (!summary.value.trim()) return;
  answer.value = "Loading...";
  try {
    const data = await $fetch("/api/summarise", {
      method: "POST",
      body: { text: summary.value },
    });
    answer.value = data.answer;
  } catch {
    answer.value = "Something went wrong. Check again after sometime.";
  }
}
</script>
