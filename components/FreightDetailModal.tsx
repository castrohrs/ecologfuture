






import React, { useState, useEffect } from 'react';
import { Frete, Attachment, Comment, Client } from '../types';
import { XIcon, PaperClipIcon, ChatIcon, DescriptionIcon, TruckIcon, UserCircleIcon, MapIcon, DocumentTextIcon, CalendarIcon, PaletteIcon } from './icons';

interface FreightDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    frete: Frete;
    onUpdateFrete: (frete: Frete) => void;
    clients?: Client[]; // Optional for now to prevent breaking if not passed
    onOpenClientModal?: () => void;
}

const FreightDetailModal: React.FC<FreightDetailModalProps> = ({ isOpen, onClose, frete, onUpdateFrete, clients = [], onOpenClientModal }) => {
    const [formData, setFormData] = useState<Frete>(frete);
    const [newComment, setNewComment] = useState('');

    useEffect(() => {
        setFormData(frete);
    }, [frete]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    
    const handleNumericChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value === '' ? 0 : parseFloat(value) }));
    };

    const handleSave = () => {
        onUpdateFrete({ ...formData, lastStatusChange: Date.now() });
        onClose();
    };

    const handleAddComment = () => {
        if (newComment.trim()) {
            const comment: Comment = {
                id: `comment-${Date.now()}`,
                user: 'Operador',
                text: newComment.trim(),
                date: new Date().toLocaleString('pt-BR'),
            };
            setFormData(prev => ({...prev, comments: [...(prev.comments || []), comment]}));
            setNewComment('');
        }
    };
    
    const handleAddAttachment = () => {
        const fileName = prompt("Digite o nome do anexo (simulação):", "NotaFiscal.pdf");
        if (fileName) {
            const newAttachment: Attachment = {
                id: `att-${Date.now()}`,
                name: fileName,
                size: 0, // Mock size
                url: '#', 
            };
            setFormData(prev => ({...prev, attachments: [...(prev.attachments || []), newAttachment]}));
        }
    };

    if (!isOpen) return null;
    
    const FormField: React.FC<{label: string, name: keyof Frete, value: any, onChange: any, type?: string, placeholder?: string, isNumeric?: boolean, icon?: React.ReactNode}> = 
        ({label, name, value, onChange, type = "text", placeholder, isNumeric, icon}) => (
        <div>
            <label htmlFor={name} className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">
                {icon} {label}
            </label>
            <input
                id={name}
                name={name}
                type={type}
                placeholder={placeholder || label}
                value={value || ''}
                onChange={isNumeric ? handleNumericChange : onChange}
                className="w-full p-2.5 text-sm bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
        </div>
    );

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-[60] flex justify-center items-center" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="p-5 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center shrink-0">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-3">
                        <TruckIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        Detalhes do Frete #{formData.id}
                    </h2>
                    <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                        <XIcon className="w-7 h-7" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                        {/* Basic Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-2">
                                    <UserCircleIcon className="w-4 h-4"/> Cliente
                                </label>
                                <div className="flex gap-2">
                                    <input 
                                        list="clients-list" 
                                        id="cliente"
                                        name="cliente"
                                        value={formData.cliente} 
                                        onChange={handleChange} 
                                        className="flex-1 p-2.5 text-sm bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    />
                                    <datalist id="clients-list">
                                        {clients.map(c => <option key={c.id} value={c.name} />)}
                                    </datalist>
                                    <button type="button" onClick={onOpenClientModal} className="bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 font-semibold px-3 rounded-lg text-sm hover:bg-blue-200 dark:hover:bg-blue-800">Novo</button>
                                </div>
                            </div>
                            
                            <FormField label="Data" name="data" value={formData.data} onChange={handleChange} icon={<CalendarIcon className="w-4 h-4"/>} />
                            <FormField label="Horário" name="horario" value={formData.horario} onChange={handleChange} />
                            <FormField label="Origem / Terminal" name="terminal" value={formData.terminal} onChange={handleChange} icon={<MapIcon className="w-4 h-4"/>} />
                            <FormField label="Destino" name="destino" value={formData.destino} onChange={handleChange} icon={<MapIcon className="w-4 h-4"/>} />
                        </div>

                        {/* Specific Freight Details */}
                        <h3 className="text-base font-bold text-slate-700 dark:text-slate-300 border-b pb-2 border-slate-200 dark:border-slate-600">Dados da Carga</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            <FormField label="Container" name="container" value={formData.container} onChange={handleChange} />
                            <FormField label="Tipo" name="tipo" value={formData.tipo} onChange={handleChange} />
                            <FormField label="Peso (kg)" name="peso" value={formData.peso} onChange={handleNumericChange} isNumeric />
                            <FormField label="DI / BR" name="di_br" value={formData.di_br} onChange={handleChange} />
                            <FormField label="Referência" name="referencia" value={formData.referencia} onChange={handleChange} />
                            <FormField label="Free Time" name="free_time" value={formData.free_time} onChange={handleChange} />
                        </div>

                        {/* Transport Details */}
                        <h3 className="text-base font-bold text-slate-700 dark:text-slate-300 border-b pb-2 border-slate-200 dark:border-slate-600">Transporte & Motorista</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <FormField label="Motorista" name="motorista" value={formData.motorista} onChange={handleChange} icon={<TruckIcon className="w-4 h-4"/>} />
                            <FormField label="CT-e" name="cte" value={formData.cte} onChange={handleChange} icon={<DocumentTextIcon className="w-4 h-4"/>} />
                            <FormField label="Placa Cavalo" name="cavalo" value={formData.cavalo} onChange={handleChange} />
                            <FormField label="Placa Carreta" name="carreta" value={formData.carreta} onChange={handleChange} />
                        </div>
                        
                        <div className="pt-2">
                             <FormField label="Valor do Frete (R$)" name="vrFrete" value={formData.vrFrete} onChange={handleNumericChange} isNumeric />
                        </div>

                        {/* Observations */}
                        <div>
                            <label htmlFor="obs" className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">
                                <DescriptionIcon className="w-4 h-4"/> Observações
                            </label>
                            <textarea 
                                id="obs" name="obs" rows={3} 
                                value={formData.obs} onChange={handleChange} 
                                className="w-full p-2.5 text-sm bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                    </div>

                    {/* Sidebar: Comments & Attachments & Settings */}
                    <div className="space-y-6 lg:border-l lg:pl-6 border-slate-200 dark:border-slate-700">
                        
                        {/* Card Color Settings */}
                        <div>
                            <h3 className="text-base font-bold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                <PaletteIcon className="w-4 h-4"/> Cor do Cartão
                            </h3>
                            <div className="flex gap-2 flex-wrap">
                                {[
                                    { color: '#3b82f6', label: 'Azul' }, 
                                    { color: '#ef4444', label: 'Vermelho' }, 
                                    { color: '#10b981', label: 'Verde' }, 
                                    { color: '#f59e0b', label: 'Amarelo' },
                                    { color: '#8b5cf6', label: 'Roxo' },
                                    { color: '#ec4899', label: 'Rosa' },
                                ].map((c) => (
                                    <button
                                        key={c.color}
                                        type="button"
                                        onClick={() => setFormData(prev => ({ ...prev, cardColor: c.color }))}
                                        className={`w-8 h-8 rounded-full border-2 ${formData.cardColor === c.color ? 'border-white scale-110' : 'border-transparent'} shadow-sm transition-all`}
                                        style={{ backgroundColor: c.color }}
                                        title={c.label}
                                    />
                                ))}
                                <button 
                                    type="button"
                                    onClick={() => setFormData(prev => ({ ...prev, cardColor: undefined }))}
                                    className={`w-8 h-8 rounded-full border-2 bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs ${!formData.cardColor ? 'border-blue-500' : 'border-transparent'}`}
                                    title="Padrão"
                                >
                                    <XIcon className="w-3 h-3 text-gray-500" />
                                </button>
                            </div>
                        </div>

                        {/* Comments */}
                        <div>
                            <h3 className="text-base font-bold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                <ChatIcon className="w-4 h-4"/> Comentários
                            </h3>
                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-3 h-48 overflow-y-auto mb-3 space-y-3 border border-slate-200 dark:border-slate-700">
                                {formData.comments && formData.comments.length > 0 ? (
                                    formData.comments.map(comment => (
                                        <div key={comment.id} className="bg-white dark:bg-slate-800 p-2 rounded shadow-sm text-xs">
                                            <div className="flex justify-between font-bold text-slate-500 dark:text-slate-400 mb-1">
                                                <span>{comment.user}</span>
                                                <span>{comment.date}</span>
                                            </div>
                                            <p className="text-slate-700 dark:text-slate-200">{comment.text}</p>
                                        </div>
                                    ))
                                ) : <p className="text-slate-400 text-xs text-center pt-10">Nenhum comentário.</p>}
                            </div>
                            <div className="flex gap-2">
                                <input 
                                    type="text" 
                                    placeholder="Escreva um comentário..." 
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                                    className="flex-1 p-2 text-xs border border-slate-300 dark:border-slate-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700"
                                />
                                <button onClick={handleAddComment} disabled={!newComment.trim()} className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50">
                                    <ChatIcon className="w-4 h-4"/>
                                </button>
                            </div>
                        </div>

                        {/* Attachments */}
                        <div>
                            <h3 className="text-base font-bold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                                <PaperClipIcon className="w-4 h-4"/> Anexos
                            </h3>
                            <div className="space-y-2 mb-3">
                                {formData.attachments && formData.attachments.length > 0 ? (
                                    formData.attachments.map(att => (
                                        <div key={att.id} className="flex items-center justify-between bg-slate-50 dark:bg-slate-700 p-2 rounded border border-slate-200 dark:border-slate-600">
                                            <span className="text-xs truncate max-w-[150px] text-slate-700 dark:text-slate-200">{att.name}</span>
                                            <button className="text-blue-500 hover:underline text-xs">Baixar</button>
                                        </div>
                                    ))
                                ) : <p className="text-slate-400 text-xs">Nenhum anexo.</p>}
                            </div>
                            <button onClick={handleAddAttachment} className="w-full py-2 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg text-slate-500 dark:text-slate-400 text-xs hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2">
                                <PaperClipIcon className="w-4 h-4"/> Adicionar Anexo
                            </button>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-5 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-3 shrink-0 rounded-b-xl">
                    <button onClick={onClose} className="px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors">
                        Cancelar
                    </button>
                    <button onClick={handleSave} className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-lg shadow-blue-500/30 transition-all transform hover:-translate-y-0.5">
                        Salvar Alterações
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FreightDetailModal;
