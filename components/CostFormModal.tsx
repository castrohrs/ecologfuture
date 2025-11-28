import React, { useState, useEffect } from 'react';

interface CostFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (record: any) => void;
    title: string;
    categories: string[];
}

const CostFormModal: React.FC<CostFormModalProps> = ({ isOpen, onClose, onSave, title, categories }) => {
    const [formData, setFormData] = useState({
        name: '', description: '', category: '', value: '', date: '', observation: ''
    });
    const [attachment, setAttachment] = useState<File | null>(null);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});

    useEffect(() => {
        if (!isOpen) {
            setFormData({ name: '', description: '', category: '', value: '', date: '', observation: '' });
            setAttachment(null);
            setErrors({});
        }
    }, [isOpen]);

    const validate = () => {
        const newErrors: { [key: string]: string } = {};
        if (!formData.name.trim()) newErrors.name = "O nome é obrigatório.";
        
        // Safe parsing for validation
        const val = parseFloat(formData.value);
        if (!formData.value || isNaN(val) || val <= 0) {
            newErrors.value = "O valor deve ser um número positivo.";
        }
        
        if (!formData.date) newErrors.date = "A data é obrigatória.";
        if (!formData.category) newErrors.category = "A categoria é obrigatória.";
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        
        const newRecord = {
            id: Date.now(),
            ...formData,
            value: parseFloat(formData.value),
            attachment: attachment ? attachment.name : undefined,
        };
        onSave(newRecord);
        onClose();
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[2002]" onClick={onClose}>
            <div className="bg-bg-card p-6 rounded-lg shadow-xl w-full max-w-2xl text-light relative border border-border-color" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-text hover:text-light text-xl">
                    <i className="fas fa-times"></i>
                </button>

                <form onSubmit={handleSubmit} noValidate>
                    <h2 className="text-xl font-bold mb-6 border-b border-border-color pb-2">{title}</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="form-group">
                            <label className="form-label">Nome / Título <span className="text-red-500">*</span></label>
                            <input 
                                type="text" 
                                name="name" 
                                value={formData.name} 
                                onChange={handleChange} 
                                className={`form-input ${errors.name ? 'border-danger focus:border-danger' : ''}`} 
                                placeholder="Ex: Aluguel, Salário..."
                            />
                            {errors.name && <p className="error-text"><i className="fas fa-exclamation-circle mr-1"></i>{errors.name}</p>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Categoria <span className="text-red-500">*</span></label>
                            <select 
                                name="category" 
                                value={formData.category} 
                                onChange={handleChange} 
                                className={`form-input ${errors.category ? 'border-danger focus:border-danger' : ''}`}
                            >
                                <option value="">Selecione...</option>
                                {categories.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                            {errors.category && <p className="error-text"><i className="fas fa-exclamation-circle mr-1"></i>{errors.category}</p>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Valor (R$) <span className="text-red-500">*</span></label>
                            <input 
                                type="number" 
                                name="value" 
                                value={formData.value} 
                                onChange={handleChange} 
                                className={`form-input ${errors.value ? 'border-danger focus:border-danger' : ''}`} 
                                step="0.01" 
                                placeholder="0,00"
                            />
                            {errors.value && <p className="error-text"><i className="fas fa-exclamation-circle mr-1"></i>{errors.value}</p>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Data <span className="text-red-500">*</span></label>
                            <input 
                                type="date" 
                                name="date" 
                                value={formData.date} 
                                onChange={handleChange} 
                                className={`form-input ${errors.date ? 'border-danger focus:border-danger' : ''}`} 
                            />
                            {errors.date && <p className="error-text"><i className="fas fa-exclamation-circle mr-1"></i>{errors.date}</p>}
                        </div>

                        <div className="form-group md:col-span-2">
                            <label className="form-label">Descrição Detalhada</label>
                            <textarea 
                                name="description" 
                                value={formData.description} 
                                onChange={handleChange} 
                                className="form-input min-h-[80px]"
                                placeholder="Detalhes adicionais sobre o custo..."
                            ></textarea>
                        </div>

                        <div className="form-group md:col-span-2">
                            <label className="form-label">Anexo (Comprovante)</label>
                            <div className="relative">
                                <input 
                                    type="file" 
                                    onChange={(e) => setAttachment(e.target.files ? e.target.files[0] : null)} 
                                    className="block w-full text-sm text-gray-400
                                      file:mr-4 file:py-2 file:px-4
                                      file:rounded-md file:border-0
                                      file:text-sm file:font-semibold
                                      file:bg-secondary file:text-white
                                      hover:file:bg-opacity-90
                                      cursor-pointer bg-bg-main border border-border-color rounded-md" 
                                />
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end gap-3 pt-4 border-t border-border-color">
                        <button type="button" onClick={onClose} className="px-5 py-2.5 bg-border-color text-light font-semibold rounded-md hover:bg-opacity-80 transition-colors">
                            Cancelar
                        </button>
                        <button type="submit" className="px-5 py-2.5 bg-primary text-white font-semibold rounded-md hover:bg-opacity-90 transition-colors shadow-lg flex items-center gap-2">
                            <i className="fas fa-save"></i> Salvar Registro
                        </button>
                    </div>
                </form>
                 <style>{`
                    .form-label { display: block; margin-bottom: 0.5rem; font-size: 0.9rem; font-weight: 600; color: #e2e8f0; }
                    .form-input { padding: 0.75rem; border: 1px solid #475569; border-radius: 0.5rem; font-size: 1rem; background-color: #0f172a; color: #f8fafc; width: 100%; transition: border-color 0.2s, box-shadow 0.2s; }
                    .form-input:focus { outline: none; border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2); }
                    .form-input.border-danger { border-color: #ef4444; }
                    .form-input.border-danger:focus { box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.2); }
                    .error-text { color: #fca5a5; font-size: 0.8rem; margin-top: 0.25rem; display: flex; align-items: center; }
                 `}</style>
            </div>
        </div>
    );
};

export default CostFormModal;