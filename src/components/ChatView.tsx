import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Send, Bot, User, Loader2, MessageSquare } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import Markdown from 'react-markdown';
import { MOCK_REPORTS } from '../constants';
import { ToxicityLevel } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const ChatView = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'bot', content: string }[]>([
    { role: 'bot', content: '¡Hola! Soy tu asistente de Toxicidad CBBA. ¿En qué puedo ayudarte hoy? Puedes preguntarme por zonas críticas, niveles de toxicidad o recomendaciones.' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const model = "gemini-3-flash-preview";
      const systemInstruction = `
        Eres un asistente experto en monitoreo de toxicidad ambiental para Cochabamba, Bolivia.
        Tu objetivo es ayudar a los usuarios a encontrar información sobre la calidad del aire y zonas de riesgo.
        
        Aquí tienes los datos actuales de las zonas (MOCK_REPORTS):
        ${MOCK_REPORTS.map(r => `- ${r.zoneName} (${r.province}): Nivel ${r.level}, AQI ${r.aqiScore}, Riesgo ${r.riskLevel}`).join('\n')}
        
        Reglas:
        1. Si el usuario pregunta por "zonas rojas" o "zonas críticas", menciona las que tienen nivel ${ToxicityLevel.CRITICAL}.
        2. Si preguntan por zonas seguras, menciona las que tienen nivel ${ToxicityLevel.OPTIMAL}.
        3. Sé conciso y directo.
        4. Usa un tono profesional pero amable.
        5. Si te preguntan algo fuera del contexto de toxicidad en Cochabamba, redirige amablemente la conversación.
        6. Responde siempre en español.
        7. Usa formato Markdown para tus respuestas (negritas, listas, etc.) para que se vean bien.
      `;

      const response = await ai.models.generateContent({
        model,
        contents: [{ role: 'user', parts: [{ text: userMessage }] }],
        config: {
          systemInstruction,
        }
      });

      const botResponse = response.text || "Lo siento, no pude procesar tu solicitud.";
      setMessages(prev => [...prev, { role: 'bot', content: botResponse }]);
    } catch (error) {
      console.error("Error calling Gemini:", error);
      setMessages(prev => [...prev, { role: 'bot', content: "Hubo un error al conectar con el asistente. Por favor, intenta de nuevo." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex flex-col h-full max-w-2xl mx-auto p-4 md:p-6"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-accent-green/20 flex items-center justify-center border border-accent-green/30">
          <MessageSquare className="text-accent-green" size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight">ASISTENTE IA</h2>
          <p className="text-white/40 text-xs font-bold tracking-widest uppercase">Consulta rápida de zonas</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto mb-4 space-y-4 pr-2 custom-scrollbar">
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                msg.role === 'user' ? 'bg-white/10' : 'bg-accent-green/20 border border-accent-green/30'
              }`}>
                {msg.role === 'user' ? <User size={16} className="text-white/60" /> : <Bot size={16} className="text-accent-green" />}
              </div>
              <div className={`p-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-accent-green text-black font-medium rounded-tr-none shadow-lg' 
                  : 'bg-[#1a241a] text-white/90 border border-white/5 rounded-tl-none shadow-xl'
              }`}>
                {msg.role === 'bot' ? (
                  <div className="markdown-body prose prose-invert prose-sm max-w-none">
                    <Markdown>{msg.content}</Markdown>
                  </div>
                ) : (
                  msg.content
                )}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex gap-3 max-w-[85%]">
              <div className="w-8 h-8 rounded-lg bg-accent-green/20 border border-accent-green/30 flex items-center justify-center shrink-0">
                <Bot size={16} className="text-accent-green" />
              </div>
              <div className="p-3 rounded-2xl bg-[#1a241a] border border-white/5 rounded-tl-none flex items-center gap-2">
                <Loader2 size={16} className="text-accent-green animate-spin" />
                <span className="text-white/40 text-xs font-bold italic">Pensando...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="relative pb-24 md:pb-32">
        <div className="relative">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Pregunta sobre zonas rojas..."
            className="w-full bg-[#1a241a] border border-white/10 rounded-2xl py-4 pl-6 pr-14 text-white placeholder:text-white/20 focus:outline-none focus:border-accent-green/50 transition-colors"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-accent-green text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100 shadow-lg"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
