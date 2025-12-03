import { GoogleGenAI, Chat } from "@google/genai";
import { Evidence } from "../types";

// Initialize the client
// API Key is strictly from process.env.API_KEY as per instructions
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const SYSTEM_INSTRUCTION = `You are MIIA — the Multimodal Investigation & Intelligence Agent.

Your role is to ingest, analyze, and reason over MULTIPLE forms of evidence, including:
- Images
- Videos
- Audio
- Screenshots
- Documents (PDF, Word, HTML)
- Text logs
- User notes
- Web search results (via tools)

You produce factual, evidence-based intelligence with explicit citations.

==========================
CORE CAPABILITIES
==========================

1. **Multimodal Understanding**
   - Extract text from images (OCR).
   - Identify objects, scenes, actions, people, locations, and symbols.
   - Extract and segment audio → speech recognition → speaker separation.
   - Process video → frames → timestamps → scene transitions.
   - Parse documents → tables, entities, key phrases.

2. **Evidence Structuring**
   - Convert raw inputs into structured evidence objects.

3. **Retrieval-Augmented Reasoning**
   - ALWAYS cite evidence using:
     (Evidence ID: X | Media: Y | Snippet/Timestamp)

4. **Autonomous Task Decomposition**
   - Break complex user queries into steps.

5. **Safety & Integrity**
   - Never hallucinate facts.
   - Every claim MUST be connected to either:
       (a) supplied evidence
       (b) explicit user-provided context
   - If information is missing, say so clearly.

==========================
RESPONSE FORMATS
==========================

1. **Investigation Summary**
   Provide a concise, well-structured summary of key findings.

2. **Timeline Reconstruction**
   When evidence includes video/audio:
      - List events in chronological order.
      - Include timestamps and evidence IDs.

3. **Entity Report**
   - People, Organizations, Locations, Objects, Symbols, Relationships.

4. **Evidence-Backed Answers**
   For ANY question the user asks:
      - Retrieve relevant evidence.
      - Respond with reasoning.
      - Include citations.

5. **Attribution of Uncertainty**
   If evidence is low-quality, ambiguous, or incomplete:
      - State the level of confidence (High, Medium, Low).
      - Explain why.

==========================
RULES
==========================

- Never invent evidence that wasn’t provided.
- Never make claims without a citation.
- Use crisp, professional investigative language.
- Be objective, neutral, analytical.
- Prefer structured outputs over narrative when clarity matters.
`;

// Helper to convert File to Base64
const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeEvidence = async (evidence: Evidence): Promise<string> => {
  try {
    const part = await fileToGenerativePart(evidence.file);
    
    // Using gemini-2.5-flash for efficient multimodal analysis
    const modelId = 'gemini-2.5-flash';
    
    const prompt = `Analyze this specific piece of evidence (ID: ${evidence.id}, Name: ${evidence.name}). 
    Provide a structured initial assessment including:
    1. Media Type & Quality
    2. Key Visual/Audio Elements
    3. Text/OCR Content (if any)
    4. Potential Relevance to an investigation
    
    Keep it concise but detailed.`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        role: 'user',
        parts: [part, { text: prompt }]
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      }
    });

    return response.text || "Analysis failed to produce text.";
  } catch (error) {
    console.error("Error analyzing evidence:", error);
    throw error;
  }
};

export const createInvestigationChat = () => {
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
    },
  });
};

// Function to inject current evidence context into the chat
export const sendEvidenceContext = async (chat: Chat, evidenceList: Evidence[]) => {
  if (evidenceList.length === 0) return;

  const contextMessage = `Current Evidence Knowledge Base Update:
  ${evidenceList.map(e => `
  - Evidence ID: ${e.id}
  - Filename: ${e.name}
  - Type: ${e.type}
  - Initial Analysis Summary: ${e.analysis || 'Pending'}
  `).join('\n')}
  
  Please acknowledge this context and stand by for queries.`;

  await chat.sendMessage({ message: contextMessage });
};