const { GoogleGenAI } = require('@google/genai');

/**
 * Shared helper to call Google Gemini API safely with clear error handling.
 */
const generateWithGemini = async (prompt) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    const err = new Error('GEMINI_API_KEY is not configured in .env');
    err.statusCode = 503;
    throw err;
  }

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
  });

  return response.text;
};

/**
 * @desc    Explain code or markdown note content (or suggest improvements)
 * @route   POST /api/gemini/explain
 * @access  Private
 */
const explainContent = async (req, res, next) => {
  try {
    const { text, type = 'note' } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Text content is required for Gemini AI' });
    }

    const prompts = {
      note: `You are a helpful senior software engineer. Explain the following project note clearly in simple, structured markdown:\n\n${text}`,
      suggest: `You are a senior technical writer and engineer. Review the following markdown note and suggest concrete improvements for clarity, structure, and missing technical details:\n\n${text}`,
      code: `You are an expert code reviewer. Explain what the following code does, step by step, including key functions, data flow, and any potential edge cases:\n\n\`\`\`\n${text}\n\`\`\``,
    };

    const prompt = prompts[type] || prompts.note;
    const result = await generateWithGemini(prompt);

    return res.json({ result, mode: type });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate technical documentation for a code snippet/file
 * @route   POST /api/gemini/docs
 * @access  Private
 */
const generateDocs = async (req, res, next) => {
  try {
    const { code, filename = 'snippet' } = req.body;
    if (!code || !code.trim()) {
      return res.status(400).json({ message: 'Code text is required' });
    }

    const prompt = `Generate clean, developer-friendly Markdown documentation for the file "${filename}". Include an overview, functions/classes with parameters & return values, and a short usage example:\n\n\`\`\`\n${code}\n\`\`\``;
    const result = await generateWithGemini(prompt);

    return res.json({ result, mode: 'docs' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate a README.md for a project
 * @route   POST /api/gemini/readme
 * @access  Private
 */
const generateReadme = async (req, res, next) => {
  try {
    const { projectName, description, scope, notesSummary = '', filesSummary = '' } = req.body;
    if (!projectName) {
      return res.status(400).json({ message: 'projectName is required' });
    }

    const prompt = `Generate a professional, well-structured GitHub README.md in Markdown for the following project:
- Project Name: ${projectName}
- Description: ${description || 'N/A'}
- Scope: ${scope || 'N/A'}
- Key Notes: ${notesSummary || 'None yet'}
- Project Files: ${filesSummary || 'None yet'}

Include sections: Overview, Features, Tech Stack, Getting Started, and Usage.`;

    const result = await generateWithGemini(prompt);
    return res.json({ result, mode: 'readme' });
  } catch (error) {
    next(error);
  }
};

module.exports = { explainContent, generateDocs, generateReadme };
