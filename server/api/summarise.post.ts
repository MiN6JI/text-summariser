export default defineEventHandler(async (event) => {
  const { text } = await readBody(event);
  const { geminiApiKey, geminiModel } = useRuntimeConfig(event);

  const data = await $fetch<any>(
    "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    {
      method: "POST",
      timeout: 60000,
      headers: { Authorization: `Bearer ${geminiApiKey}` },
      body: {
        model: geminiModel,
        messages: [
          {
            role: "system",
            content: "Summarise the text in no more than 8 short points.",
          },
          {
            role: "user",
            content: text,
          },
        ],
      },
    },
  );

  return {
    answer: data.choices[0].message.content,
  };
});
