import { GoogleGenerativeAI } from '@google/genai';
import { fileToBase64 } from './fileService';

const apiKey = (process.env.GEMINI_API_KEY || process.env.API_KEY || '').trim();

export async function analyzeDocument(file: File): Promise<{ fullText: string; documentType: string; keyFields: Record<string, string> }> {
  if (!apiKey) {
    return {
      fullText: 'OCR não configurado. Defina GEMINI_API_KEY em .env.local para habilitar a análise com IA.',
      documentType: file.type || 'desconhecido',
      keyFields: {}
    };
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  const mimeType = file.type || 'image/jpeg';
  const base64 = await fileToBase64(file);
  const result = await model.generateContent([
    { inlineData: { data: base64, mimeType } },
    { text: 'Extraia o texto completo e identifique campos-chave como emitente, CNPJ, data e valor.' }
  ]);
  const text = result.response.text();
  return {
    fullText: text,
    documentType: mimeType.includes('pdf') ? 'PDF' : 'imagem',
    keyFields: {}
  };
}

export async function editImageWithGemini(imageBase64: string, mimeType: string, prompt: string): Promise<string> {
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY ausente. Configure em .env.local para usar edição de imagem.');
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  const res = await model.generateContent([
    { text: `Edite a imagem conforme: ${prompt}. Retorne apenas a imagem resultante.` },
    { inlineData: { data: imageBase64, mimeType } }
  ]);
  const candidate = res.response.candidates?.[0];
  const parts = candidate?.content?.parts || [] as any[];
  const inline = parts.find(p => (p as any).inlineData)?.inlineData as any;
  if (inline?.data) {
    return inline.data as string; // base64
  }
  throw new Error('Falha ao gerar imagem com Gemini.');
}
