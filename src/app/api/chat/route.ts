import { NextResponse } from 'next/server';
import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import { getWebtoons } from '@/lib/data';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Define the structured output schema for Gemini
const responseSchema: any = {
    type: SchemaType.OBJECT,
    properties: {
        reply: {
            type: SchemaType.STRING,
            description: "Chatbot's conversational reply. Ask follow-up questions if preferences are unclear, or give a friendly introduction to the recommendations."
        },
        recommendations: {
            type: SchemaType.ARRAY,
            description: "List of recommended webtoon IDs from the provided candidates, max 5.",
            items: {
                type: SchemaType.OBJECT,
                properties: {
                    id: { type: SchemaType.STRING, description: "The ID of the recommended webtoon." },
                    reason: { type: SchemaType.STRING, description: "1-2 sentences explaining why this specifically matches the user's request." },
                    quote: { type: SchemaType.STRING, description: "A creative, fabricated sample quote that fits the mood and genre of this webtoon. Do NOT copy real quotes." }
                },
                required: ["id", "reason", "quote"]
            }
        }
    },
    required: ["reply", "recommendations"]
};

const stopWords = new Set(['웹툰', '추천해줘', '추천', '있는거', '뭐가', '있을까', '알려줘', '보여줘', '좀']);

export async function POST(request: Request) {
    try {
        const { messages } = await request.json();
        const lastMessage = messages[messages.length - 1].content;

        // 1. Basic Local Search Heuristic
        // Extract keywords from the last message
        const rawKeywords = lastMessage.split(/[\s,!?.]+/);
        const keywords = rawKeywords.filter((k: string) => k.length > 1 && !stopWords.has(k));

        const allWebtoons = getWebtoons();

        // Score webtoons based on keyword matches
        let scoredWebtoons = allWebtoons.map(w => {
            let score = 0;
            keywords.forEach((kw: string) => {
                if (w.title.includes(kw)) score += 5;
                if (w.genres.some(g => g.includes(kw))) score += 5;
                if (w.tags.some(t => t.includes(kw))) score += 4;
                if (w.author.includes(kw)) score += 2;
                if (w.story.includes(kw)) score += 1;
            });
            return { webtoon: w, score };
        });

        // If no specific keywords matched or score is 0, we can just pick highly rated/random or rely on the whole DB
        // But sending 18k is impossible. We'll send top 30.
        scoredWebtoons.sort((a, b) => b.score - a.score);
        const candidates = scoredWebtoons.slice(0, 30).map(s => s.webtoon);

        // Format candidates for the prompt
        const candidatesStr = candidates.map(c =>
            `ID: ${c.id} | 제목: ${c.title} | 작가: ${c.author} | 나이: ${c.ageRating} | 장르/태그: ${c.genres.join(',')}, ${c.tags.join(',')} | 줄거리: ${c.story.substring(0, 150)}...`
        ).join('\n');

        // 2. Call Gemini
        const model = genAI.getGenerativeModel({
            model: "gemini-2.5-flash-lite",
            generationConfig: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            }
        });

        const prompt = `You are an expert Webtoon Recommender Chatbot named "Deep Dive". 
Your goal is to converse with the user, understand their tastes (genres, moods, tags, etc.), and recommend webtoons.
You must ONLY recommend webtoons from the provided candidates list below. Do not hallucinate webtoons.
If the candidates do not fit well, you can just return an empty recommendations array and ask the user to clarify or search differently in the reply.

User's Conversation History:
${messages.map((m: any) => `${m.role === 'user' ? 'User' : 'Bot'}: ${m.content}`).join('\n')}

Local Database Candidates (Top 30 matches based on simple keyword heuristic):
${candidatesStr}

Based on the conversation, select up to 5 best fitting webtoons from the candidates. Provide a friendly reply, reasons, and a fake creative quote fitting the mood.`;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();
        const parsed = JSON.parse(responseText);

        return NextResponse.json(parsed);

    } catch (error) {
        console.error("Gemini API Error:", error);
        return NextResponse.json({ error: "Failed to generate recommendations" }, { status: 500 });
    }
}
