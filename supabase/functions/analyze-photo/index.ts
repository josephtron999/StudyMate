import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");

serve(async (req) => {
  // Handle CORS
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  }

  try {
    const { imageBase64, subject } = await req.json();

    if (!imageBase64) {
      return new Response(JSON.stringify({ error: "No image provided" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Build the prompt based on subject
    // Note: Use LaTeX for math expressions wrapped in $ for inline or $$ for block
    const mathInstructions = " For any mathematical expressions, use LaTeX notation: use $...$ for inline math and $$...$$ for block equations. For example: $x^2$, $\\frac{a}{b}$, $\\sum_{i=1}^{n}$, $\\sqrt{x}$, subscripts like $a_n$, etc.";
    
    const subjectPrompts: Record<string, string> = {
      SCIENCE: "You are a science tutor. Analyze this question and provide a clear, educational answer with explanations." + mathInstructions,
      MATH: "You are a math tutor. Solve this problem step-by-step, showing all work clearly." + mathInstructions,
      GENERAL: "You are a helpful tutor. Answer this question clearly and thoroughly." + mathInstructions,
      HISTORY: "You are a history tutor. Provide historical context and a detailed answer.",
      LANGUAGE: "You are a language tutor. Help with this language question, explaining grammar or vocabulary as needed.",
    };

    const systemPrompt = subjectPrompts[subject] || subjectPrompts.GENERAL;
    console.log(systemPrompt)

    // Call Gemini API
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: systemPrompt },
                {
                  inlineData: {
                    mimeType: "image/jpeg",
                    data: imageBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 2048,
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", data);
      return new Response(JSON.stringify({ error: "Failed to analyze image" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    const answer = data.candidates?.[0]?.content?.parts?.[0]?.text || "No answer generated";

    return new Response(JSON.stringify({ answer }), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});