const { generateContent } = require("../config/gemini");

exports.generate = async (requestData) => {
  const { topic, level, difficulty, type, language, keywords } = requestData;

  // Check if Groq API key is properly set
  if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY === 'your_groq_api_key_here') {
    // Return mock content for testing
    return {
      title: `${topic} - Generated Content`,
      level,
      difficulty,
      type,
      language,
      content: `This is a sample ${type} about ${topic} at ${level} level. Please set your GROQ_API_KEY in the .env file to enable AI content generation.`
    };
  }

  // Build the prompt with optional additional instructions
  let prompt = `Generate a ${type} about "${topic}".
Level: ${level} (CEFR)
Language: ${language}
Make it educational, engaging, and appropriate for the specified level.`;

  if (keywords && keywords.trim()) {
    prompt += `\n\nAdditional Instructions: ${keywords.trim()}`;
  }

  const systemPrompt = "You are an educational content generator. Create engaging, informative content for language learners.";

  try {
    const content = await generateContent(prompt, systemPrompt);

    return {
      title: `${topic} - Generated Content`,
      level,
      difficulty,
      type,
      language,
      content: content
    };
  } catch (error) {
    console.error('Groq Content Generation Error:', error.message);
    return {
      title: `${topic} - Generated Content`,
      level,
      difficulty,
      type,
      language,
      content: `[API Error]\n\nTopic: ${topic}\nLevel: ${level}\nType: ${type}\n\nError: ${error.message}\n\nPlease check your GROQ_API_KEY in the .env file.`
    };
  }
};
