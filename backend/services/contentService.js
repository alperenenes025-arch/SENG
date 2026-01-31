const { generateContent } = require("../config/gemini");

exports.generate = async (requestData) => {
  const { topic, level, difficulty, type, language } = requestData;

  // Check if Gemini API key is properly set
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
    // Return mock content for testing
    return {
      title: `${topic} - Generated Content`,
      level,
      difficulty,
      type,
      language,
      content: `This is a sample ${type} about ${topic} at ${level} level. Please set your GEMINI_API_KEY in the .env file to enable AI content generation.`
    };
  }

  const prompt = `Generate a ${type} about "${topic}".
Level: ${level}
Difficulty: ${difficulty}
Language: ${language}
Make it educational, clear, and concise.`;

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
    console.error('Gemini Content Generation Error:', error.message);
    return {
      title: `${topic} - Generated Content`,
      level,
      difficulty,
      type,
      language,
      content: `[API Error]\n\nTopic: ${topic}\nLevel: ${level}\nType: ${type}\n\nError: ${error.message}\n\nPlease check your GEMINI_API_KEY in the .env file.`
    };
  }
};
