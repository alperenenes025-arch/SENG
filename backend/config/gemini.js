const Groq = require("groq-sdk");
require("dotenv").config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Model to use - Llama 3.3 70B is fast and capable
const MODEL = "llama-3.3-70b-versatile";

// Generate content with Groq
const generateContent = async (prompt, systemPrompt = "") => {
    const messages = [];
    
    if (systemPrompt) {
        messages.push({ role: "system", content: systemPrompt });
    }
    messages.push({ role: "user", content: prompt });
    
    const completion = await groq.chat.completions.create({
        messages,
        model: MODEL,
        temperature: 0.6,
        max_tokens: 2048,
    });
    
    return completion.choices[0]?.message?.content || "";
};

// Generate content with JSON response
const generateJSON = async (prompt, systemPrompt = "", retries = 2) => {
    const jsonSystemPrompt = systemPrompt 
        ? `${systemPrompt}\n\nIMPORTANT: Return ONLY valid JSON, no markdown code blocks, no explanations.`
        : "IMPORTANT: Return ONLY valid JSON, no markdown code blocks, no explanations.";
    
    let lastError;
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            const messages = [
                { role: "system", content: jsonSystemPrompt },
                { role: "user", content: prompt }
            ];
            
            const completion = await groq.chat.completions.create({
                messages,
                model: MODEL,
                temperature: 0.6,
                max_tokens: 2048,
                response_format: { type: "json_object" },
            });
            
            let text = completion.choices[0]?.message?.content || "{}";
            
            // Remove markdown code blocks if present
            text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            
            // Try to fix common JSON issues
            // Remove trailing commas before ] or }
            text = text.replace(/,(\s*[\]\}])/g, '$1');
            
            return JSON.parse(text);
        } catch (error) {
            console.error(`JSON generation attempt ${attempt + 1} failed:`, error.message);
            lastError = error;
            if (attempt < retries) {
                await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds before retry to avoid rate limits
            }
        }
    }
    throw lastError;
};

// Legacy exports for compatibility
const genAI = null;
const getModel = () => null;

module.exports = { genAI, getModel, generateContent, generateJSON };
