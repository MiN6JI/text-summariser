<template>
  <div style="padding: 20px">
    <h3>LINKS</h3>
    <NuxtLink to="/">Home</NuxtLink>
    <NuxtLink to="/text-summary">Text Summary</NuxtLink>
    <NuxtLink to="/chat">Chat Here!</NuxtLink>
  </div>
  <div>
    <h2>Chat with AI!</h2>
    <div v-for="(message, index) in messages" :key="index">
      <b>{{ message.role === "user" ? "You" : "AI" }}: </b>
      <span style="white-space: pre-wrap">{{ message.content }}</span>
    </div>

    <form @submit.prevent="submit">
      <textarea maxlength="500" placeholder="Say Hi!" v-model="input" />
      <div>{{ messages.length }}/500</div>
      <div>
        <button :disabled="loading || !input.trim()" type="submit">
          {{ loading ? "Thinking..." : "Send" }}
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

const input = ref("");
const messages = ref([]);
const loading = ref(false);

async function submit() {
  const text = input.value.trim();
  if (!text || loading.value) return;

  messages.value.push({
    role: "user",
    content: text,
  });

  input.value = "";
  loading.value = true;

  try {
    const data = await $fetch("/api/chat", {
      method: "POST",
      body: {
        messages: messages.value.slice(-9),
      },
    });

    messages.value.push({
      role: "assistant",
      content: data.answer,
    });
  } catch {
    messages.value.pop();
    input.value = text;
    alert("Something went wrong");
  } finally {
    loading.value = false;
  }
}
</script>
