const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Get the Gemini model - using gemini-pro which is stable
const getModel = (modelName = "gemini-2.0-flash") => {
    return genAI.getGenerativeModel({ model: modelName });
};

// Generate content with Gemini
const generateContent = async (prompt, systemPrompt = "") => {
    const model = getModel();
    
    const fullPrompt = systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt;
    
    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    return response.text();
};

// Generate content with JSON response
const generateJSON = async (prompt, systemPrompt = "") => {
    const model = getModel();
    
    const fullPrompt = systemPrompt 
        ? `${systemPrompt}\n\nIMPORTANT: Return ONLY valid JSON, no markdown code blocks.\n\n${prompt}` 
        : `IMPORTANT: Return ONLY valid JSON, no markdown code blocks.\n\n${prompt}`;
    
    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    let text = response.text();
    
    // Remove markdown code blocks if present
    text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    return JSON.parse(text);
};

module.exports = { genAI, getModel, generateContent, generateJSON };
