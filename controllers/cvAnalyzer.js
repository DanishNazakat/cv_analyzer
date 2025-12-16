// controllers/cvAnalyzer.js

// CommonJS syntax mein packages import karein
const { OpenAI } = require('openai');

// OpenAI client setup. Yeh key ko .env file se utha lega.
const openai = new OpenAI();

// Main CV Analysis Function
const analyzeCV = async (req, res) => {
    // 1. Inputs req.body se lein
    const { cvText, jobDescriptionText } = req.body;

    // 2. Input Validation
    if (!cvText || cvText.trim().length === 0 || !jobDescriptionText || jobDescriptionText.trim().length === 0) {
        // Agar koi bhi field missing ya khaali spaces ho, toh 400 Bhej dein
        return res.status(400).json({ 
            success: false,
            message: "CV aur Job Description, dono mein zaroori text hona chahiye." 
        });
    }

    try {
        // 3. Prompt Tayyar Karein (Critical Instruction for JSON output ke saath)
        const systemPrompt = `
            You are an expert Resume/CV Analyst. Your task is to compare the provided CV text with the Job Description text.
            
            CRITICAL INSTRUCTION: Your response MUST be a single, valid JSON object. Do not include any text, notes, or explanations outside the JSON structure.
            
            The JSON object must contain these four fields:
            1. "ats_score": Integer (out of 100) based on keyword matching and relevance to the Job Description.
            2. "ai_score": Integer (out of 100) based on overall CV quality, structure, and professional formatting.
            3. "improvements": An array of 5 concise strings suggesting specific improvements for the CV.
            4. "improved_cv": A revised, improved version of the CV incorporating suggestions to better match the Job Description.
        `;

        const userPrompt = `
            --- JOB DESCRIPTION ---
            ${jobDescriptionText}
            --- CANDIDATE CV ---
            ${cvText}
        `;

        // 4. OpenAI API Call
        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini", // Cost-effective aur fast model
            messages: [
                { role: "system", content: systemPrompt }, // System prompt role
                { role: "user", content: userPrompt }      // User prompt (Data)
            ],
            // JSON output ki guarantee ke liye
            response_format: { "type": "json_object" }, 
        });

        // 5. Response Handle Karein
        const jsonContent = completion.choices[0].message.content;
        
        // Console mein raw JSON dekhein (debugging ke liye)
        console.log("OpenAI Raw Response Content:", jsonContent); 

        // JSON ko parse karein
        const analysisResult = JSON.parse(jsonContent);

        // 6. User ko result bhej dein
        res.status(200).json({ 
            success: true, 
            data: analysisResult 
        });

    } catch (error) {
        // 🚨 Robust Error Handling
        console.error("CV ANALYSIS FAILED:", error);
        
        let errorMessage = "Analysis nahi ho payi. OpenAI API mein koi masla hai.";
        let status = 500;

        // Agar error OpenAI se aaya hai (jaise 400/401/429)
        if (error.status) {
            status = error.status; 
            errorMessage = `API Error (${error.status}): ${error.message}`;
        } else if (error.message && error.message.includes('JSON')) {
             // JSON parsing error (agar AI ne galat format bheja)
             errorMessage = "API ne galat format bheja. Kripya dobara koshish karein.";
        }
        
        // Frontend ko clear JSON response bhejein
        res.status(status).json({ 
            success: false, 
            message: errorMessage,
            detail: error.message 
        });
    }
};

// Function ko CommonJS format mein export karein
module.exports = { analyzeCV };