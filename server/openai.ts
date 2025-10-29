import OpenAI from "openai";

// This is using Replit's AI Integrations service (blueprint:javascript_openai_ai_integrations)
// which provides OpenAI-compatible API access without requiring your own OpenAI API key.
// Charges are billed to your Replit credits.
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

export async function querySupplyChainData(
  userQuery: string, 
  csvData?: any[]
): Promise<string> {
  try {
    // Prepare context from CSV data if available
    let context = "You are OptiChain, an AI assistant specialized in supply chain optimization and analysis.";
    
    if (csvData && csvData.length > 0) {
      // Limit data to first 50 rows to avoid token limits
      const limitedData = csvData.slice(0, 50);
      const dataPreview = JSON.stringify(limitedData, null, 2);
      
      context += `\n\nThe user has uploaded supply chain data with the following structure and sample rows:\n${dataPreview}\n\n`;
      context += `Total rows in dataset: ${csvData.length}\n\n`;
    }
    
    context += `Please analyze the data and provide insights based on the user's question. Be specific, actionable, and format your response in a clear, professional manner.`;

    // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        { 
          role: "system", 
          content: context
        },
        { 
          role: "user", 
          content: userQuery 
        }
      ],
      max_completion_tokens: 8192,
    });

    return response.choices[0]?.message?.content || "I apologize, but I couldn't generate a response. Please try again.";
  } catch (error) {
    console.error("OpenAI API error:", error);
    throw new Error("Failed to process query with AI");
  }
}
