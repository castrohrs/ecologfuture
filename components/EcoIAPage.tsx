


import React, { useState, useEffect } from 'react';
import { useAppStore } from '../hooks/useAppStore';
import { TabId } from '../types';

// Browser compatibility check
// @ts-ignore
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = SpeechRecognition ? new SpeechRecognition() : null;

if (recognition) {
  recognition.continuous = false;
  recognition.lang = 'pt-BR';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
}

const commandMap: { [key: string]: TabId | string } = {
    // FIX: 'reports' is not a valid TabId. Changed to 'transactions' which shows summaries and charts.
    'visão geral': 'transactions',
    'relatórios': 'transactions',
    
    // Old commands (aliases)
    'transações': 'transactions',
    'operacional': 'operacional',
    'demandas': 'briefing',
    'painel de demandas': 'briefing',
    'frota': 'fleet-control',
    'controle de frota': 'fleet-control',
    'orçamento': 'freight-quotation',
    'orçamento de transporte': 'freight-quotation',
    'recibos': 'receipts',
    'usuários': 'user-management',
    'gerenciamento de usuários': 'user-management',

    // New commands
    'inteligência de operação': 'eco-ia',
    'centro de notas': 'eco-note',
    'cota de viagens': 'freight-quotation',
    'movimento financeiro': 'transactions',
    'execução de campo': 'operacional',
    'chamados em andamento': 'briefing',
    'frota e rota': 'fleet-control',
    'pessoas e acessos': 'user-management',
    'requisições e retornos': 'briefing-feedback',
    'comprovantes': 'receipts',
    
    // Other commands
    // FIX: 'add-record' is not a valid TabId. Changed to 'financial-entries' to match the new tab.
    'adicionar': 'financial-entries',
    'histórico': 'history',
};

const EcoIAPage: React.FC = () => {
    const { setActiveTab } = useAppStore();
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [feedback, setFeedback] = useState('Clique no microfone e diga para onde quer ir.');
    const [isSupported, setIsSupported] = useState(true);
    const [cardIconColor, setCardIconColor] = useState('text-secondary');

    useEffect(() => {
        if (!recognition) {
            setIsSupported(false);
            setFeedback('Reconhecimento de voz não é suportado neste navegador. Tente usar o Google Chrome.');
            return;
        }

        const handleResult = (event: any) => {
            const command = event.results[event.results.length - 1][0].transcript.toLowerCase().trim();
            setTranscript(`Você disse: "${command}"`);
            
            const foundKey = Object.keys(commandMap).find(key => command.includes(key));
            
            if (foundKey) {
                const destination = commandMap[foundKey];
                setFeedback(`Entendido! Navegando para ${foundKey}...`);
                setActiveTab(destination as TabId);
            } else {
                setFeedback(`Comando "${command}" não reconhecido. Tente novamente.`);
            }
            setIsListening(false);
        };

        const handleError = (event: any) => {
            if (event.error === 'no-speech' || event.error === 'audio-capture') {
                setFeedback('Não ouvi nada. Tente falar mais perto do microfone.');
            } else {
                setFeedback(`Erro: ${event.error}`);
            }
            setIsListening(false);
        };
        
        recognition.addEventListener('result', handleResult);
        recognition.addEventListener('error', handleError);
        recognition.addEventListener('end', () => setIsListening(false));

        return () => {
            recognition.removeEventListener('result', handleResult);
            recognition.removeEventListener('error', handleError);
            recognition.removeEventListener('end', () => setIsListening(false));
        };

    }, [setActiveTab]);

    const toggleListening = () => {
        if (!isSupported || !recognition) return;

        if (isListening) {
            recognition.stop();
            setIsListening(false); // Manually set state in case 'end' event doesn't fire immediately
        } else {
            // Speak the greeting
            try {
                const utterance = new SpeechSynthesisUtterance("Fala comigo, irmão");
                utterance.lang = 'pt-BR';
                window.speechSynthesis.speak(utterance);
            } catch (error) {
                console.error("Speech synthesis failed:", error);
            }

            setTranscript('');
            setFeedback('Ouvindo...');
            recognition.start();
            setIsListening(true);
        }
    };

    const colors = [
        { name: 'Azul (Secondary)', class: 'text-secondary', bg: 'bg-secondary' },
        { name: 'Verde (Primary)', class: 'text-primary', bg: 'bg-primary' },
        { name: 'Verde Claro (Success)', class: 'text-success', bg: 'bg-success' },
        { name: 'Amarelo (Warning)', class: 'text-warning', bg: 'bg-warning' },
        { name: 'Vermelho (Danger)', class: 'text-danger', bg: 'bg-danger' },
    ];

    const exampleCards = [
        { icon: 'fa-truck-moving', label: 'Ir para Frota', command: 'Frota e rota' },
        { icon: 'fa-file-invoice-dollar', label: 'Ver Financeiro', command: 'Movimento Financeiro' },
        { icon: 'fa-users', label: 'Gerenciar Usuários', command: 'Pessoas e acessos' },
        { icon: 'fa-clipboard-list', label: 'Abrir Demandas', command: 'Chamados em andamento' },
    ];

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8">
            <div className="bg-bg-card rounded-lg p-8 shadow-lg text-center w-full max-w-2xl">
                <h2 className="text-3xl font-bold text-light mb-2">
                    <i className="fas fa-microphone-alt mr-3 text-secondary"></i>
                    Navegação por Voz
                </h2>
                <p className="text-gray-text mb-8">{feedback}</p>

                <div className="relative inline-block">
                     {isListening && (
                        <span className="absolute inset-0 rounded-full bg-secondary opacity-75 animate-ping"></span>
                    )}
                    <button
                        onClick={toggleListening}
                        disabled={!isSupported}
                        className={`relative w-32 h-32 rounded-full flex items-center justify-center transition-all duration-300 text-white text-5xl shadow-lg hover:shadow-2xl focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-bg-card
                            ${isListening ? 'bg-red-500' : 'bg-secondary hover:bg-primary'}
                            ${!isSupported && 'bg-gray-600 cursor-not-allowed'}`}
                        aria-label={isListening ? 'Parar de ouvir' : 'Começar a ouvir'}
                    >
                        <i className="fas fa-microphone-alt"></i>
                    </button>
                </div>
                
                {transcript && (
                    <div className="mt-8 animate-fade-in-up">
                        <p className="text-light font-mono bg-bg-main p-4 rounded-md border-l-4 border-secondary text-lg">{transcript}</p>
                    </div>
                )}
            </div>

            {/* Customization Section */}
            <div className="w-full max-w-4xl">
                <div className="flex flex-col items-center mb-6">
                    <p className="text-gray-text text-sm mb-3">Personalize a cor dos ícones abaixo:</p>
                    <div className="flex gap-3">
                        {colors.map((c) => (
                            <button
                                key={c.name}
                                onClick={() => setCardIconColor(c.class)}
                                className={`w-8 h-8 rounded-full ${c.bg} border-2 border-transparent hover:scale-110 transition-transform ${cardIconColor === c.class ? 'ring-2 ring-white ring-offset-2 ring-offset-bg-main' : ''}`}
                                title={`Definir cor: ${c.name}`}
                            />
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    {exampleCards.map((card, index) => (
                        <div key={index} className="bg-bg-card p-4 rounded-lg shadow-md flex flex-col items-center justify-center text-center hover:bg-bg-card/80 transition-colors cursor-pointer group" onClick={() => {
                            // Simulate voice command on click
                             const synth = window.speechSynthesis;
                             const utter = new SpeechSynthesisUtterance(card.command);
                             utter.lang = 'pt-BR';
                             synth.speak(utter);
                        }}>
                            <div className={`w-16 h-16 rounded-full bg-bg-main flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300`}>
                                <i className={`fas ${card.icon} ${cardIconColor} text-2xl transition-colors duration-300`}></i>
                            </div>
                            <h3 className="text-light font-semibold">{card.label}</h3>
                            <p className="text-xs text-gray-text mt-1">Diga: "{card.command}"</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* New Connection Button */}
            <div className="mt-8">
                <button 
                    onClick={() => setActiveTab('conexao')}
                    className="px-8 py-4 bg-gradient-to-r from-primary to-secondary text-white font-bold rounded-full shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 flex items-center gap-3"
                >
                    <i className="fas fa-network-wired"></i>
                    Conectar ao Eco.IA
                </button>
            </div>
        </div>
    );
};

export default EcoIAPage;