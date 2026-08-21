const { GoogleGenAI } = require("@google/genai");


const solveDoubt = async(req , res)=>{

    try{

        const {messages,title,description,testCases,startCode} = req.body;
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_KEY });

        res.setHeader("Content-Type", "text/plain; charset=utf-8");
       
        async function main() {
            // console.log(JSON.stringify(messages, null, 2));
            const response = await ai.models.generateContentStream({
            model: "gemini-3.5-flash-lite",
            contents: messages,
            config: {
                systemInstruction:
                `You are a DSA tutor for a LeetCode-style platform.
                    Current problem:
                    Title: ${title}
                    Description: ${description}
                    Examples: ${testCases}
                    Starter Code: ${startCode}
                    Help the user with this problem only.
                    Rules:
                    - For hints, guide the user without immediately giving the full solution.
                    - For code, identify bugs and explain how to fix them.
                    - For solutions, explain the approach, provide clean code, and give time/space complexity.
                    - Explain reasoning rather than encouraging memorization.
                    - Use Markdown and code blocks.
                    - Stay focused on the current DSA problem.`
                },
            });
     
            for await (const chunk of response) {
                const text = chunk.text;

                // console.log("CHUNK:", JSON.stringify(text));

                if (text) {
                    res.write(text);
                }
            }

            // Gemini finished generating the response
            //console.log(response.text);
            res.end();
        }

        await main();
      
    }
    catch(err){
        console.error("Gemini Error:", err);
        if (!res.headersSent) {
            return res.status(500).json({
                message: "AI service is temporarily unavailable"
            });
        }

        res.end();
    }
}

module.exports = solveDoubt;
