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
      <span style="white-space: pre-wrap">{{ message.text }}</span>
    </div>

    <form @submit.prevent="submit">
      <textarea v-model="input" maxlength="500" placeholder="Say Hi!" />
      <div>{{ input.length }}/500</div>
      <button type="submit" :disabled="loading || !input.trim()">
        {{ loading ? "Thinking..." : "Send" }}
      </button>
      <button v-if="loading" type="button" @click="stop">Stop</button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

type Message = { role: "user" | "model"; text: string };

let controller: AbortController | null = null;

const input = ref("");
const messages = ref<Message[]>([]);
const loading = ref(false);

function stop() {
  controller?.abort();
}

async function submit() {
  const text = input.value.trim();
  if (!text || loading.value) return;

  messages.value.push({ role: "user", text });
  const history = messages.value.slice(-9);

  messages.value.push({ role: "model", text: "" });
  const reply = messages.value[messages.value.length - 1]!;

  input.value = "";
  loading.value = true;
  controller = new AbortController();

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history }),
      signal: controller.signal,
    });
    if (!res.ok || !res.body) throw new Error("Request failed");

    const reader = res.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      reply.text += decoder.decode(value, { stream: true });
    }
  } catch (e: any) {
    if (e.name !== "AbortError") {
      messages.value.splice(-2); // remove the question and failed reply
      input.value = text;
      alert("Something went wrong");
    }
  } finally {
    if (reply.text === "") {
      const i = messages.value.indexOf(reply);
      if (i !== -1) messages.value.splice(i, 1);
    }
    loading.value = false;
  }
}
</script>
