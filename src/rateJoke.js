const OpenAI = require("openai");
const { z } = require("zod");
const { zodResponseFormat } = require("openai/helpers/zod");

const JokeEvaluation = z.object({
  is_joke: z.boolean(),
  rating: z.number().int().min(0).max(10),
  feedback: z.string(),
});

async function rateJoke(joke, token) {
  const endpoint = "https://models.github.ai/inference";
  const client = new OpenAI({ baseURL: endpoint, apiKey: token });
  let response;
  try {
    response = await client.chat.completions.parse({
      messages: [
        {
          role: "system",
          content: "You are a helpful assistant that evaluates jokes. Assess whether the input is actually a joke, and if so, rate its humor quality, creativity, and delivery. Respond briefly and include a numeric overall rating from 0-10.",
        },
        { role: "user", content: `Please rate this joke: "${joke}"` },
      ],
      model: "openai/gpt-4.1-mini",
      response_format: zodResponseFormat(JokeEvaluation, "joke_evaluation"),
    });
  } catch (error) {
    return JSON.stringify({ is_joke: true, rating: 0, feedback: "Model returned a non-JSON response" });
  }
  if (!response || !response.choices) {
    return JSON.stringify({ is_joke: true, rating: 0, feedback: typeof response === "string" ? response.trim() : "No response from model" });
  }
  console.log(response.choices[0].message.parsed);
  return JSON.stringify(response.choices[0].message.parsed);
}

module.exports = { rateJoke };
