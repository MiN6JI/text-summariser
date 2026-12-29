<template>
  <div style="padding: 20px">
    <h3>LINKS</h3>
    <NuxtLink to="/">Home</NuxtLink>
    <NuxtLink to="/text-summary">Text Summary</NuxtLink>
    <NuxtLink to="/chat">Chat Here!</NuxtLink>
  </div>
  <div>
    <h2>Text Summariser</h2>
    <form @submit.prevent="submit">
      <textarea placeholder="Paste the information here!" v-model="summary" />
      <div>{{ summary.length }}/500</div>
      <div>
        <button :disabled="disabledSubmit" type="submit">
          {{ loading ? "Summarising..." : "Summarise" }}
        </button>
      </div>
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
import { ref, computed } from "vue";

const summary = ref("");
const answer = ref(null);

const loading = ref(false);

const disabledSubmit = computed(
  () =>
    !summary.value.trim() ||
    summary.value.length > 500 ||
    loading.value === true,
);

async function submit() {
  if (!summary.value.trim()) return;
  loading.value = true;
  answer.value = "Loading...";
  try {
    const data = await $fetch("/api/summarise", {
      method: "POST",
      body: { text: summary.value },
    });
    answer.value = data.answer;
  } catch {
    answer.value = "Something went wrong. Check again after sometime.";
  } finally {
    loading.value = false;
  }
}
</script>
