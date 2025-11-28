
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useAppStore } from '../hooks/useAppStore';
import { FinancialRecord, RevenueRecord, ReceivableRecord, RecordType, Demand, TabId } from '../types';
import { GoogleGenAI } from "@google/genai";

interface Message {
    text: string;
    sender: 'user' | 'bot';
    timestamp: Date;
}

// --- Voice Recognition Setup ---
// @ts-ignore
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = SpeechRecognition ? new SpeechRecognition() : null;

if (recognition) {
    recognition.continuous = false;
    recognition.lang = 'pt-BR'; // Default to PT, but commands handles EN keywords
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
}

// --- Command Mapping ---
// Maps spoken phrases to specific TabIds for navigation
const voiceCommands: { [key: string]: TabId } = {
    // Portuguese Commands
    'painel': 'dashboard',
    'dashboard': 'dashboard',
    'início': 'dashboard',
    'home': 'dashboard',
    'visão geral': 'dashboard',
    
    'transações': 'transactions',
    'financeiro': 'transactions',
    'movimento': 'transactions',
    'ver transações': 'transactions',
    
    'adicionar': 'financial-entries',
    'novo registro': 'financial-entries',
    'lançamento': 'financial-entries',
    'nova receita': 'financial-entries',
    'novo custo': 'financial-entries',
    'novo gasto': 'financial-entries',
    
    'frota': 'fleet-control',
    'veículos': 'fleet-control',
    'caminhões': 'fleet-control',
    'manutenção': 'fleet-control',
    
    'custos fixos': 'custos-fixos',
    'despesas fixas': 'custos-fixos',
    
    'custos variáveis': 'custos-variaveis',
    'despesas variáveis': 'custos-variaveis',
    
    'receitas': 'faturamento-receita',
    'faturamento': 'faturamento-receita',
    
    'contabilidade': 'advnc-contabil',
    'fiscal': 'advnc-contabil',
    'impostos': 'advnc-contabil',
    
    'notas': 'eco-note',
    'anotações': 'eco-note',
    'bloco de notas': 'eco-note',
    
    'agenda': 'eco-agenda',
    'contatos': 'eco-agenda',
    'telefones': 'eco-agenda',
    
    'drive': 'eco-drive',
    'arquivos': 'eco-drive',
    'documentos': 'eco-drive',
    
    'usuários': 'user-management',
    'equipe': 'user-management',
    'time': 'user-management',
    
    'operacional': 'operacional',
    'mapas': 'operacional',
    'rota': 'operacional',
    
    'checklist': 'port-checklist',
    'vistoria': 'port-checklist',
    
    'cte': 'cte-reader',
    'conhecimento': 'cte-reader',
    
    'configurações': 'dados-gerais-pg',
    'ajustes': 'dados-gerais-pg',
    'empresa': 'dados-gerais-pg',

    // English Commands (for "world-class" accessibility)
    'go to transactions': 'transactions',
    'open transactions': 'transactions',
    'show transactions': 'transactions',
    
    'add new revenue': 'financial-entries',
    'add revenue': 'financial-entries',
    'add cost': 'financial-entries',
    'new record': 'financial-entries',
    'create entry': 'financial-entries',
    
    'fleet': 'fleet-control',
    'vehicles': 'fleet-control',
    
    'fixed costs': 'custos-fixos',
    'variable costs': 'custos-variaveis',
    
    'accounting': 'advnc-contabil',
    'taxes': 'advnc-contabil',
};

const isRecordInvalid = (item: FinancialRecord | RevenueRecord | ReceivableRecord, type: RecordType): boolean => {
    if (!item.name || !item.description || item.value == null || !item.category) return true;
    switch (type) {
        case 'fixedCosts': case 'variableCosts': return !(item as FinancialRecord).date;
        case 'revenues': return !(item as RevenueRecord).date || !(item as RevenueRecord).client;
        case 'receivables': return !(item as ReceivableRecord).dueDate || !(item as ReceivableRecord).client;
        default: return false;
    }
};

const ChatWidget: React.FC = () => {
    const { financialData, calendarEvents, setActiveTab } = useAppStore();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const messagesContainerRef = useRef<HTMLDivElement>(null);

    // --- System Alerts Logic ---
    const alerts = useMemo(() => {
        const generatedAlerts = [];
        const now = new Date();
        now.setHours(0, 0, 0, 0);

        // 1. Upcoming Payments
        const upcomingPayments = calendarEvents.filter(e => {
            const dueDate = new Date(e.dueDate);
            return e.status === 'pending' && dueDate >= now;
        });
        if (upcomingPayments.length > 0) {
            generatedAlerts.push({ title: 'Contas a Vencer', message: `Existem ${upcomingPayments.length} contas próximas do vencimento.` });
        }

        // 2. Incomplete Financial Data
        const allRecords = [
            ...financialData.fixedCosts.map(r => ({ ...r, type: 'fixedCosts' as RecordType })),
            ...financialData.variableCosts.map(r => ({ ...r, type: 'variableCosts' as RecordType })),
            ...financialData.revenues.map(r => ({ ...r, type: 'revenues' as RecordType })),
            ...financialData.receivables.map(r => ({ ...r, type: 'receivables' as RecordType })),
        ];
        const incompleteRecords = allRecords.filter(r => isRecordInvalid(r, r.type) || !r.attachment);
        if (incompleteRecords.length > 0) {
            generatedAlerts.push({ title: 'Registros Incompletos', message: `${incompleteRecords.length} transações financeiras precisam de atenção.` });
        }

        return generatedAlerts;
    }, [financialData, calendarEvents]);

    const hasAlerts = alerts.length > 0;

    // --- Effects ---
    useEffect(() => {
        if (isOpen && messages.length === 0) {
            let initialMessage = "👋 Olá! Eu sou o **Eco.IA**, seu assistente inteligente.\n\nEstou pronto para ajudar! Tente dizer:\n• *\"Ir para Transações\"*\n• *\"Adicionar nova receita\"*\n• *\"Ver frota\"*";
            if (alerts.length > 0) {
                initialMessage += `\n\n⚠️ **Atenção:** Encontrei ${alerts.length} alertas no sistema.`;
            }
            setMessages([{ text: initialMessage, sender: 'bot', timestamp: new Date() }]);
        }
    }, [isOpen, alerts]);

    useEffect(() => {
        if (messagesContainerRef.current) {
            messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
        }
    }, [messages, isLoading, isListening]);

    // --- Voice Logic ---
    useEffect(() => {
        if (!recognition) return;

        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            handleVoiceCommand(transcript);
            setIsListening(false);
        };

        recognition.onerror = (event: any) => {
            console.error("Speech recognition error", event.error);
            setIsListening(false);
            addBotMessage("😕 Não consegui entender. Poderia repetir ou digitar?");
        };

        recognition.onend = () => {
            setIsListening(false);
        };
    }, []);

    const toggleListening = () => {
        if (!recognition) {
            alert("Seu navegador não suporta reconhecimento de voz. Tente usar o Chrome.");
            return;
        }
        if (isListening) {
            recognition.stop();
        } else {
            try {
                recognition.start();
                setIsListening(true);
            } catch (e) {
                console.error("Error starting recognition", e);
            }
        }
    };

    const handleVoiceCommand = (transcript: string) => {
        const userMsg: Message = { text: `🎤 "${transcript}"`, sender: 'user', timestamp: new Date() };
        setMessages(prev => [...prev, userMsg]);

        const lowerTranscript = transcript.toLowerCase().trim();
        
        // Check for navigation commands by finding keys in the transcript
        // We sort keys by length desc to match specific phrases first (e.g. "add new revenue" before "add")
        const commandKey = Object.keys(voiceCommands)
            .sort((a, b) => b.length - a.length)
            .find(key => lowerTranscript.includes(key));

        if (commandKey) {
            const targetTab = voiceCommands[commandKey];
            addBotMessage(`🚀 Entendido! Navegando para **${commandKey.toUpperCase()}**...`);
            setTimeout(() => {
                setActiveTab(targetTab);
            }, 800);
        } else {
            // Fallback to AI processing for general queries
            processTextWithAI(transcript);
        }
    };

    // --- Handlers ---
    const addBotMessage = (text: string) => {
        setMessages(prev => [...prev, { text, sender: 'bot', timestamp: new Date() }]);
    };

    const processTextWithAI = async (text: string) => {
        setIsLoading(true);
        try {
            if (!process.env.API_KEY) throw new Error("API Key missing");
            
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const chatHistory = messages.map(m => `${m.sender}: ${m.text}`).join('\n');
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `Você é o Eco.IA, um assistente virtual especializado em logística e finanças para o sistema EcoLog.
                O usuário disse: "${text}".
                
                Contexto da conversa anterior:
                ${chatHistory}
                
                Se o usuário pedir para navegar ou abrir algo que você não reconheceu como comando direto, explique gentilmente que ele pode usar comandos como "Ir para [nome da tela]" ou clique no menu.
                Se for uma pergunta sobre o negócio, responda de forma curta, profissional e prestativa. Use emojis.`,
            });
            
            addBotMessage(response.text);
        } catch (error) {
            addBotMessage("🔌 Desculpe, meu cérebro está offline no momento (Erro de API). Tente navegar pelo menu lateral.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSendMessage = async (e: React.KeyboardEvent<HTMLInputElement> | React.MouseEvent) => {
        if ((e.type === 'keydown' && (e as React.KeyboardEvent).key !== 'Enter') || inputValue.trim() === '' || isLoading) {
            return;
        }
        
        if (e.type === 'keydown') (e as React.KeyboardEvent).preventDefault();

        const text = inputValue;
        setMessages(prev => [...prev, { text, sender: 'user', timestamp: new Date() }]);
        setInputValue('');
        
        // Check text commands
        const lowerText = text.toLowerCase();
        const commandKey = Object.keys(voiceCommands)
            .sort((a, b) => b.length - a.length)
            .find(key => lowerText.includes(key));
        
        if (commandKey) {
            const targetTab = voiceCommands[commandKey];
            addBotMessage(`📂 Abrindo **${commandKey.toUpperCase()}**...`);
            setTimeout(() => setActiveTab(targetTab), 500);
        } else {
            await processTextWithAI(text);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-[2000] font-sans isolate">
            {/* Chat Window */}
            {isOpen && (
                <div className="absolute bottom-20 right-0 w-[380px] h-[600px] bg-bg-card/95 backdrop-blur-xl border border-border-color/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-slide-up ring-1 ring-white/10 origin-bottom-right">
                    {/* Header */}
                    <div className="p-4 bg-gradient-to-r from-bg-card via-bg-main to-bg-card border-b border-border-color flex items-center justify-between select-none">
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white shadow-lg">
                                    <i className="fas fa-robot text-lg"></i>
                                </div>
                                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-bg-card rounded-full"></span>
                            </div>
                            <div>
                                <h3 className="font-bold text-light text-base">Eco.IA</h3>
                                <p className="text-[10px] text-secondary uppercase tracking-wider font-semibold">Assistente Virtual</p>
                            </div>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-all">
                            <i className="fas fa-times"></i>
                        </button>
                    </div>

                    {/* Messages Area */}
                    <div ref={messagesContainerRef} className="flex-1 p-4 overflow-y-auto space-y-4 scroll-smooth bg-bg-main/30">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                                <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm shadow-sm backdrop-blur-sm relative group ${
                                    msg.sender === 'user' 
                                        ? 'bg-secondary/90 text-white rounded-br-sm' 
                                        : 'bg-bg-card border border-border-color text-gray-100 rounded-bl-sm'
                                }`}>
                                    <div className="leading-relaxed" dangerouslySetInnerHTML={{ __html: msg.text.replace(/\n/g, '<br />').replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-bold">$1</strong>') }} />
                                    <span className={`text-[10px] block mt-1 text-right opacity-60 group-hover:opacity-100 transition-opacity ${msg.sender === 'user' ? 'text-white' : 'text-gray-400'}`}>
                                        {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </span>
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start animate-pulse">
                                <div className="bg-bg-card border border-border-color px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-1.5">
                                    <div className="w-2 h-2 bg-secondary rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-secondary rounded-full animate-bounce delay-100"></div>
                                    <div className="w-2 h-2 bg-secondary rounded-full animate-bounce delay-200"></div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Voice Active Indicator Overlay */}
                    {isListening && (
                        <div className="absolute inset-0 z-10 bg-bg-main/80 backdrop-blur-sm flex flex-col items-center justify-center animate-fade-in">
                            <div className="relative w-24 h-24 flex items-center justify-center">
                                <span className="absolute inset-0 rounded-full border-4 border-secondary opacity-20 animate-ping"></span>
                                <span className="absolute inset-2 rounded-full border-4 border-secondary opacity-40 animate-ping delay-75"></span>
                                <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(var(--color-secondary-val),0.6)] animate-pulse">
                                    <i className="fas fa-microphone text-3xl text-white"></i>
                                </div>
                            </div>
                            <p className="mt-6 text-lg font-bold text-white animate-pulse">Ouvindo...</p>
                            <p className="text-sm text-gray-400 mt-2">Diga "Ir para Transações"</p>
                            <button 
                                onClick={() => { recognition?.stop(); setIsListening(false); }}
                                className="mt-8 px-6 py-2 bg-red-500/20 hover:bg-red-500/40 text-red-400 border border-red-500/50 rounded-full text-sm font-semibold transition-all"
                            >
                                Cancelar
                            </button>
                        </div>
                    )}

                    {/* Input Area */}
                    <div className="p-3 bg-bg-card border-t border-border-color">
                        <div className="flex items-center gap-2 bg-bg-main rounded-full border border-border-color px-1.5 py-1.5 focus-within:border-secondary focus-within:ring-1 focus-within:ring-secondary/50 transition-all shadow-inner">
                            <button 
                                onClick={toggleListening}
                                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                                    isListening 
                                        ? 'bg-red-500 text-white scale-110 shadow-md' 
                                        : 'bg-bg-card text-gray-400 hover:text-secondary hover:bg-secondary/10'
                                }`}
                                title="Comando de Voz"
                            >
                                <i className={`fas ${isListening ? 'fa-stop' : 'fa-microphone'}`}></i>
                            </button>
                            
                            <input 
                                type="text" 
                                className="flex-1 bg-transparent text-sm text-light placeholder-gray-500 focus:outline-none px-2"
                                placeholder="Digite ou use o microfone..."
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={handleSendMessage}
                                disabled={isListening || isLoading}
                            />
                            
                            <button 
                                onClick={(e) => handleSendMessage(e)}
                                disabled={!inputValue.trim() || isLoading}
                                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                                    inputValue.trim() 
                                        ? 'bg-secondary text-white shadow-md hover:scale-105' 
                                        : 'text-gray-600 cursor-not-allowed'
                                }`}
                            >
                                <i className="fas fa-paper-plane text-sm"></i>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Floating Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`relative w-14 h-14 rounded-full shadow-2xl flex items-center justify-center text-2xl text-white transition-all duration-500 hover:scale-110 z-20 ${
                    isOpen 
                        ? 'bg-gray-700 rotate-90 hover:bg-gray-600' 
                        : 'bg-gradient-to-br from-secondary to-blue-600 hover:shadow-blue-500/50'
                }`}
            >
                 {hasAlerts && !isOpen && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 border-2 border-bg-main rounded-full flex items-center justify-center text-[10px] font-bold animate-bounce">
                        !
                    </span>
                )}
                <i className={`fas ${isOpen ? 'fa-times' : 'fa-robot'}`}></i>
            </button>

            <style>{`
                @keyframes slide-up {
                    from { opacity: 0; transform: translateY(20px) scale(0.95); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
                .animate-slide-up {
                    animation: slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1);
                }
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(5px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                    animation: fade-in 0.3s ease-out forwards;
                }
                /* Custom Scrollbar for Chat */
                .scroll-smooth::-webkit-scrollbar {
                    width: 4px;
                }
                .scroll-smooth::-webkit-scrollbar-track {
                    background: transparent;
                }
                .scroll-smooth::-webkit-scrollbar-thumb {
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 10px;
                }
                .scroll-smooth::-webkit-scrollbar-thumb:hover {
                    background: rgba(255, 255, 255, 0.2);
                }
            `}</style>
        </div>
    );
};

export default ChatWidget;
