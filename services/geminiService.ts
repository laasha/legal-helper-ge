import { GoogleGenAI, Type } from "@google/genai";
import type { ChatMessage, GeminiResponse, SupportedDocType, QnAResponse, GroundingSource, RiskAnalysisReport, AllFormData } from '../types.ts';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY });

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        ok: { type: Type.BOOLEAN },
        doc_type: { type: Type.STRING },
        title: { type: Type.STRING },
        preview_html: { type: Type.STRING },
        plain_text: { type: Type.STRING },
        sections: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    heading: { type: Type.STRING },
                    body: { type: Type.STRING },
                },
                required: ['heading', 'body'],
            },
        },
        placeholders: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    label: { type: Type.STRING },
                    anchor: { type: Type.STRING },
                },
                required: ['label', 'anchor'],
            },
        },
        validation_report: {
            type: Type.OBJECT,
            properties: {
                critical: { type: Type.ARRAY, items: { type: Type.STRING } },
                warnings: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['critical', 'warnings'],
        },
        missing_questions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
        },
        disclaimer: { type: Type.STRING },
    },
    required: ['ok', 'doc_type', 'title', 'preview_html', 'plain_text', 'sections', 'placeholders', 'validation_report', 'missing_questions', 'disclaimer'],
};

interface GeminiConfig {
    model: string;
    contents: any; // The SDK types are complex, keeping any for contents payload for flexibility but could be stricter
    config?: {
        responseSchema?: any;
        responseMimeType?: string;
        systemInstruction?: string;
        tools?: any[];
    };
}

const callGeminiAPI = async (config: GeminiConfig, retries = 3, delay = 1000): Promise<string | any> => {
    for (let i = 0; i < retries; i++) {
        try {
            const response = await ai.models.generateContent(config);

            // If a response schema is defined, parse the JSON. Otherwise, return plain text.
            if (config.config?.responseSchema) {
                return JSON.parse(response.text);
            }
            return response.text;

        } catch (error: any) {
            console.error(`Error calling Gemini API (Attempt ${i + 1}/${retries}):`, error);

            const isRetryable = error.status === 503 || error.message?.includes('timeout') || error.message?.includes('overloaded');

            if (isRetryable && i < retries - 1) {
                await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i))); // Exponential backoff
                continue;
            }

            if (error instanceof SyntaxError) { // JSON parsing error
                throw new Error("The AI returned an invalid response format. Please try again.");
            }
            throw new Error("Failed to process the request. The AI service may be temporarily unavailable or the request could not be processed. Please try again later.");
        }
    }
};

export const generateDocumentFromChat = async (docType: SupportedDocType, chatHistory: ChatMessage[], systemInstruction: string): Promise<GeminiResponse> => {
    const promptPayload = { doc_type: docType, chat_history: chatHistory };

    const response = await callGeminiAPI({
        model: 'gemini-2.5-flash',
        contents: JSON.stringify(promptPayload),
        config: {
            systemInstruction: systemInstruction,
            responseMimeType: 'application/json',
            responseSchema,
        },
    });

    if (!response.ok || !response.preview_html) {
        throw new Error("Received an invalid or incomplete JSON response from the API.");
    }

    return response as GeminiResponse;
};

export const generateDocumentFromForm = async (docType: SupportedDocType, formData: AllFormData, systemInstruction: string): Promise<GeminiResponse> => {
    const promptPayload = { doc_type: docType, form_data: formData };

    const response = await callGeminiAPI({
        model: 'gemini-2.5-flash',
        contents: JSON.stringify(promptPayload),
        config: {
            systemInstruction: systemInstruction,
            responseMimeType: 'application/json',
            responseSchema,
        },
    });

    if (!response.ok || !response.preview_html) {
        throw new Error("Received an invalid or incomplete JSON response from the API.");
    }

    return response as GeminiResponse;
};

export const refineText = async (text: string, action: 'improve' | 'shorter' | 'expand', systemInstruction: string): Promise<string> => {
    const response = await callGeminiAPI({
        model: 'gemini-2.5-flash',
        contents: JSON.stringify({ text, action }),
        config: {
            systemInstruction: systemInstruction,
        },
    });
    return response.trim();
};

export const analyzeDocumentFromText = async (documentText: string, question: string, systemInstructionTemplate: string): Promise<string> => {
    const systemInstruction = systemInstructionTemplate.replace('{documentText}', documentText);
    const response = await callGeminiAPI({
        model: 'gemini-2.5-flash',
        contents: question,
        config: {
            systemInstruction,
        },
    });
    return response.trim();
};

export const askGeneralQuestion = async (question: string, systemInstruction: string): Promise<QnAResponse> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: question,
        config: {
            tools: [{ googleSearch: {} }],
            systemInstruction: systemInstruction,
        },
    });

    const text = response.text;
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;

    const sources: GroundingSource[] = (groundingChunks || [])
        .map((chunk: any) => ({
            uri: chunk.web?.uri || '',
            title: chunk.web?.title || 'Untitled',
        }))
        .filter(source => source.uri);

    const uniqueSources = Array.from(new Map(sources.map(item => [item['uri'], item])).values());

    return { text, sources: uniqueSources };
};

export const extractDeadlineFromText = async (text: string, systemInstruction: string): Promise<string | null> => {
    try {
        const response = await callGeminiAPI({
            model: 'gemini-2.5-flash',
            contents: `Here is the document text:\n\n---\n\n${text}`,
            config: {
                systemInstruction: systemInstruction,
            },
        });

        const resultText = response.trim();

        if (/^\d{4}-\d{2}-\d{2}$/.test(resultText)) {
            return resultText;
        }

        return null;
    } catch (error) {
        console.error("Error calling Gemini API for deadline extraction:", error);
        return null;
    }
};

// FIX: Refactored to align with Gemini API guidelines for reliable JSON output.
// This function now uses a responseSchema and `responseMimeType: 'application/json'`, which prohibits the use of the googleSearch tool.
// As a result, grounding sources are no longer available for risk analysis, but the function's reliability is greatly improved.
export const performRiskAnalysis = async (documentText: string, docCategory: string, systemInstructionTemplate: string): Promise<RiskAnalysisReport> => {
    const systemInstruction = systemInstructionTemplate.replace(/{docCategory}/g, docCategory);

    const riskAnalysisSchema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                level: { type: Type.STRING, description: "Can be 'Critical', 'Warning', or 'Recommendation'" },
                clause: { type: Type.STRING, description: "The exact clause or text from the document that represents a risk." },
                explanation: { type: Type.STRING, description: "A clear explanation of why this is a risk." },
                suggestion: { type: Type.STRING, description: "A suggestion on how to mitigate the risk." },
            },
            required: ['level', 'clause', 'explanation', 'suggestion']
        }
    };

    try {
        const report: RiskAnalysisReport = await callGeminiAPI({
            model: 'gemini-2.5-flash',
            contents: `Please analyze the following document text for risks:\n\n---\n\n${documentText}`,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: 'application/json',
                responseSchema: riskAnalysisSchema,
            },
        });

        if (!Array.isArray(report)) {
            throw new Error("Received an invalid (non-array) JSON response from the risk analysis API.");
        }

        return report;
    } catch (error) {
        console.error("Error performing risk analysis:", error);
        throw new Error("Failed to perform risk analysis. The AI service may be temporarily unavailable.");
    }
};