const { generateContent, generateJSON } = require("../config/gemini");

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
  let prompt = `Generate a ${type} about "${topic}" for ${level} CEFR level learners.

Create:
1. A clear, descriptive TITLE that reflects what the content is about (keep it simple and direct)
2. The main CONTENT that is educational and appropriate for ${level} level

IMPORTANT FORMATTING RULES:
- Use proper Markdown formatting throughout
- For DIALOGUES: Put each speaker on a NEW LINE with format "**Name:** What they say"
- For ARTICLES: Use headers (##), bullet points (-), bold (**text**) for key terms
- For STORIES: Use paragraphs separated by blank lines, with dialogue on separate lines
- For EXERCISES: Use numbered lists (1. 2. 3.) and clear sections
- Include vocabulary definitions where helpful using format: **word** - definition
- Break up long paragraphs into shorter, readable sections

Language: ${language}`;

  if (keywords && keywords.trim()) {
    prompt += `\n\nAdditional Instructions: ${keywords.trim()}`;
  }

  prompt += `\n\nReturn JSON: {"title": "Simple Descriptive Title", "content": "The formatted markdown content..."}`;

  const systemPrompt = "You are an educational content generator. Create engaging, well-formatted content for language learners. Always use proper Markdown: headers, bullet points, bold for key terms, and PUT EACH DIALOGUE LINE ON A SEPARATE LINE with speaker names in bold. Never write dialogues as a single paragraph.";

  try {
    const result = await generateJSON(prompt, systemPrompt);
    
    return {
      title: result.title || `${topic} - ${type}`,
      level,
      difficulty,
      type,
      language,
      content: result.content || result.body || ''
    };
  } catch (error) {
    console.error('Groq Content Generation Error:', error.message);
    // Fallback to simple content generation
    try {
      const content = await generateContent(prompt.replace('Return JSON:', 'Write the content:'), systemPrompt);
      return {
        title: `${topic} - ${type}`,
        level,
        difficulty,
        type,
        language,
        content: content
      };
    } catch (fallbackError) {
      return {
        title: `${topic} - Generated Content`,
        level,
        difficulty,
        type,
        language,
        content: `[API Error]\n\nTopic: ${topic}\nLevel: ${level}\nType: ${type}\n\nError: ${error.message}\n\nPlease check your GROQ_API_KEY in the .env file.`
      };
    }
  }
};
