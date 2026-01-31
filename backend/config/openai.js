const OpenAI = require("openai");
require("dotenv").config();

// Only create OpenAI client if API key is provided
let client = null;

if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
  client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

module.exports = client;


