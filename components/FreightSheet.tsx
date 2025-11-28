
import React, { useState, useMemo } from 'react';
import { Frete, ClientNote, StatusOperacional, FreightSheetLayout, FreightColumn } from '../types';
import { TableCellsIcon, PlusIcon, MailIcon, PencilIcon, TrashIcon, AdjustmentsHorizontalIcon, KanbanIcon, GanttChartIcon, PieChartIcon, BarChartIcon, ChartScatterIcon, PaletteIcon, EllipsisHorizontalIcon } from './icons';
import ClientNotesModal from './ClientNotesModal';
import ColumnCustomizerModal, { ColumnConfig } from './ColumnCustomizerModal';
import CountdownTimer from './CountdownTimer';
import FreteCard from './FreteCard';
import FreightDetailModal from './FreightDetailModal';
import { useAppStore } from '../hooks/useAppStore';
import ContainerReceipt from './ContainerReceipt';

interface FreightSheetProps {
    fretes: Frete[];
    onAddFrete: (frete: Frete) => void;
    onUpdateFrete: (frete: Frete) => void;
    onDeleteFrete: (freteId: string) => void;
    clientNotes: ClientNote[];
    onAddClientNote: (note: ClientNote) => void;
    onOpenDetailModal: (frete: Frete) => void;
}

const formatCurrency = (value: number | undefined) => {
    if (value === null || value === undefined) return '-';
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

const initialColumns: ColumnConfig[] = [
    { key: "operador", header: "OPERADOR", visible: true },
    { key: "cliente", header: "CLIENTE", visible: true },
    { key: "sla", header: "SLA / PRAZO", visible: true },
    { key: "dataHora", header: "DATA HORA", visible: true },
    { key: "data", header: "DATA", visible: false },
    { key: "di_br", header: "DI / BR", visible: true },
    { key: "referencia", header: "REFERÊNCIA", visible: true },
    { key: "container", header: "CONTAINER", visible: true },
    { key: "free_time", header: "FREE TIME", visible: false },
    { key: "peso", header: "PESO", visible: true },
    { key: "terminal", header: "TERMINAL", visible: true },
    { key: "horario", header: "HORÁRIO", visible: false },
    { key: "tipo", header: "TIPO", visible: false },
    { key: "destino", header: "DESTINO", visible: true },
    { key: "motorista", header: "MOTORISTA", visible: true },
    { key: "cavalo", header: "CAVALO", visible: false },
    { key: "carreta", header: "CARRETA", visible: false },
    { key: "cte", header: "CTE / OC", visible: true },
    { key: "vrFrete", header: "VR. FRETE", visible: true },
    { key: "obs", header: "OBS", visible: false }
];

const chartColors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f97316', '#14b8a6', '#f59e0b', '#ef4444'];

const FreightSheet: React.FC<FreightSheetProps> = ({ fretes, onAddFrete, onUpdateFrete, onDeleteFrete, clientNotes, onAddClientNote }) => {
    const { freightColumns, addFreightColumn, updateFreightColumn, deleteFreightColumn } = useAppStore();
    const [notesModalClient, setNotesModalClient] = useState<string | null>(null);
    const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);
    const [columns, setColumns] = useState<ColumnConfig[]>(initialColumns);
    const [layout, setLayout] = useState<FreightSheetLayout | 'container-receipt'>('tabela');
    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [selectedFrete, setSelectedFrete] = useState<Frete | null>(null);
    const [isExcelMode, setIsExcelMode] = useState(false);
    
    // Column Management State
    const [editingColumnId, setEditingColumnId] = useState<string | null>(null);
    const [editingColumnTitle, setEditingColumnTitle] = useState('');
    const [isAddingColumn, setIsAddingColumn] = useState(false);
    const [newColumnTitle, setNewColumnTitle] = useState('');

    const onOpenDetailModal = (frete: Frete) => {
        setSelectedFrete(frete);
        setDetailModalOpen(true);
    };

    const visibleColumns = columns.filter(c => c.visible);

    const handleClientClick = (clientName: string) => setNotesModalClient(clientName);

    const handleAddRow = () => {
        const newFrete: Frete = {
            id: `frete-${Date.now()}`, operador: '', cliente: '',
            data: new Date().toLocaleDateString('pt-BR', { year: 'numeric', month: '2-digit', day: '2-digit' }).split('/').reverse().join('-'), // YYYY-MM-DD for input
            horario: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
            di_br: '', referencia: '', container: '', free_time: '', peso: 0, terminal: '', tipo: '', destino: '', motorista: '',
            cavalo: '', carreta: '', cte: '', vrFrete: 0, obs: '', status: freightColumns[0]?.id || 'Aguardando Alocação',
            attachments: [], comments: [],
        };
        onAddFrete(newFrete);
        // Only open modal if not in Excel mode, otherwise let them type in the grid
        if (!isExcelMode) {
            onOpenDetailModal(newFrete); 
        }
    };

    const handleGridChange = (id: string, field: keyof Frete, value: any) => {
        const frete = fretes.find(f => f.id === id);
        if (frete) {
            const updatedFrete = { ...frete, [field]: value };
            onUpdateFrete(updatedFrete);
        }
    };

    const handleSendEmail = () => {
        const subject = "Planilha de Fretes";
        const headersCsv = visibleColumns.map(c => c.header).join(';');
        const rowsCsv = fretes.map(frete => visibleColumns.map(col => col.key === 'dataHora' ? `${frete.data} ${frete.horario}` : frete[col.key as keyof Frete] ?? '').join(';'));
        const csvContent = `${headersCsv}\n${rowsCsv.join('\n')}`;
        const body = `Olá,\n\nSegue a planilha de fretes.\n\nAtenciosamente,\n\n--- DADOS CSV ---\n${csvContent}`;
        window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };

    const handleSaveColumns = (newColumns: ColumnConfig[]) => setColumns(newColumns);

    const getStatusColor = (status: string) => {
        const normalizedStatus = status.toLowerCase();
        if (normalizedStatus.includes('aguardando')) return 'bg-yellow-500';
        if (normalizedStatus.includes('rota') || normalizedStatus.includes('coletando')) return 'bg-blue-500';
        if (normalizedStatus.includes('trânsito') || normalizedStatus.includes('transito')) return 'bg-purple-500';
        if (normalizedStatus.includes('pendente')) return 'bg-orange-500';
        if (normalizedStatus.includes('fechamento') || normalizedStatus.includes('faturamento')) return 'bg-green-500';
        return 'bg-gray-400';
    };

    // --- MEMOIZED DATA FOR LAYOUTS ---
    const fretesByStatus = useMemo(() => fretes.reduce((acc, frete) => {
        (acc[frete.status] = acc[frete.status] || []).push(frete);
        return acc;
    }, {} as Record<string, Frete[]>), [fretes]);

    const fretesByClient = useMemo(() => fretes.reduce((acc, frete) => {
        (acc[frete.cliente] = acc[frete.cliente] || []).push(frete);
        return acc;
    }, {} as Record<string, Frete[]>), [fretes]);

    const dataByClient = useMemo(() => fretes.reduce((acc, f) => {
        acc[f.cliente] = (acc[f.cliente] || 0) + 1;
        return acc;
    }, {} as Record<string, number>), [fretes]);

    const dataByStatus = useMemo(() => fretes.reduce((acc, f) => {
        const status = f.status || 'Sem Status';
        const currentVal = acc[status] as number | undefined;
        acc[status] = (currentVal || 0) + 1;
        return acc;
    }, {} as Record<string, number>), [fretes]);

    const pontosData = useMemo<{x: number; y: number; label: string;}[]>(
         () => fretes.map(f => ({ x: f.peso || 0, y: f.vrFrete || 0, label: f.cliente })).filter(d => d.x > 0 && d.y > 0), 
         [fretes]
    );

    const LayoutSwitcher = () => {
        const buttons: { view: FreightSheetLayout | 'container-receipt'; icon: React.ReactNode; label: string }[] = [
            { view: 'tabela', icon: <TableCellsIcon />, label: 'Planilha' },
            { view: 'kanban', icon: <KanbanIcon />, label: 'Kanban' },
            { view: 'gantt', icon: <GanttChartIcon />, label: 'Gantt' },
            { view: 'pizza', icon: <PieChartIcon />, label: 'Pizza' },
            { view: 'barra-vertical', icon: <BarChartIcon />, label: 'Barra Vertical' },
            { view: 'barra-horizontal', icon: <BarChartIcon className="transform -rotate-90" />, label: 'Barra Horizontal' },
            { view: 'pontos', icon: <ChartScatterIcon />, label: 'Pontos' },
            { view: 'container-receipt', icon: <i className="fas fa-file-invoice"></i>, label: 'Recibo Container' },
        ];
        return (
            <div className="flex items-center bg-slate-200 dark:bg-slate-700/50 p-1 rounded-lg mb-4 self-start overflow-x-auto max-w-full">
                {buttons.map(btn => (
                     <button key={btn.view} onClick={() => setLayout(btn.view)} title={btn.label}
                        className={`p-2 rounded-md transition-colors duration-200 flex-shrink-0 ${ layout === btn.view ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/80 dark:hover:bg-slate-600' }`}
                    >{btn.icon}</button>
                ))}
            </div>
        );
    };

    // --- LAYOUT RENDER FUNCTIONS (Invoked directly to preserve input focus) ---

    const renderTabelaLayout = () => (
         <div className={`flex-1 overflow-auto bg-white dark:bg-slate-800 rounded-lg ${isExcelMode ? 'border border-slate-400 dark:border-slate-600' : 'border border-slate-200 dark:border-slate-700'} relative`}>
            <table className={`w-full text-sm text-left whitespace-nowrap ${isExcelMode ? 'border-collapse' : ''}`}>
                <thead className={`text-xs text-slate-700 uppercase bg-slate-100 dark:bg-slate-700 dark:text-slate-400 sticky top-0 z-30 shadow-sm ${isExcelMode ? '' : ''}`}>
                    <tr>
                        {visibleColumns.map((col, index) => (
                            <th 
                                key={col.key} 
                                scope="col" 
                                className={`px-4 py-3 font-bold bg-slate-200 dark:bg-slate-900 border-b border-slate-300 dark:border-slate-600
                                    ${isExcelMode ? 'border-r border-slate-300 dark:border-slate-600 select-none' : ''}
                                    ${index === 0 ? 'sticky left-0 z-20 shadow-[2px_0_5px_rgba(0,0,0,0.1)]' : ''}
                                `}
                            >
                                {col.header}
                            </th>
                        ))}
                        <th scope="col" className={`px-4 py-3 font-bold border-b border-slate-300 dark:border-slate-600 text-center sticky right-0 z-20 bg-slate-200 dark:bg-slate-900 shadow-[-2px_0_5px_rgba(0,0,0,0.1)] ${isExcelMode ? 'border-l' : ''}`}>AÇÕES</th>
                    </tr>
                </thead>
                <tbody className={`divide-y divide-slate-200 dark:divide-slate-700 ${isExcelMode ? 'divide-none' : ''}`}>
                    {fretes.map((frete) => (
                        <tr key={frete.id} className={`hover:bg-blue-50 dark:hover:bg-slate-700/30 transition-colors duration-150 text-slate-800 dark:text-slate-300 group`}>
                            {visibleColumns.map((col, index) => (
                                <td 
                                    key={col.key} 
                                    className={`px-4 py-3 bg-white dark:bg-slate-800 group-hover:bg-blue-50 dark:group-hover:bg-slate-700/30
                                        ${isExcelMode ? 'border border-slate-300 dark:border-slate-600 p-0 h-10' : ''}
                                        ${col.key === 'vrFrete' && !isExcelMode ? 'font-semibold text-green-600 dark:text-green-400 text-right' : ''}
                                        ${index === 0 ? 'sticky left-0 z-10 shadow-[2px_0_5px_rgba(0,0,0,0.1)]' : ''}
                                    `}
                                >
                                    {isExcelMode ? (
                                        col.key === 'dataHora' ? (
                                            <div className="flex w-full h-full">
                                                <input 
                                                    type="date" 
                                                    className="w-1/2 h-full bg-transparent border-none outline-none px-2 text-xs focus:bg-blue-50 dark:focus:bg-slate-700"
                                                    value={frete.data || ''}
                                                    onChange={(e) => handleGridChange(frete.id, 'data', e.target.value)}
                                                />
                                                <input 
                                                    type="time" 
                                                    className="w-1/2 h-full bg-transparent border-none outline-none px-1 text-xs focus:bg-blue-50 dark:focus:bg-slate-700 border-l border-slate-200"
                                                    value={frete.horario || ''}
                                                    onChange={(e) => handleGridChange(frete.id, 'horario', e.target.value)}
                                                />
                                            </div>
                                        ) : col.key === 'vrFrete' || col.key === 'peso' ? (
                                            <input 
                                                type="number"
                                                className="w-full h-full bg-transparent border-none outline-none px-2 text-right focus:bg-blue-50 dark:focus:bg-slate-700"
                                                value={frete[col.key as keyof Frete] as number}
                                                onChange={(e) => handleGridChange(frete.id, col.key as keyof Frete, parseFloat(e.target.value))}
                                            />
                                        ) : (
                                            <input 
                                                type="text"
                                                className="w-full h-full bg-transparent border-none outline-none px-2 focus:bg-blue-50 dark:focus:bg-slate-700"
                                                value={(frete[col.key as keyof Frete] as string) || ''}
                                                onChange={(e) => handleGridChange(frete.id, col.key as keyof Frete, e.target.value)}
                                            />
                                        )
                                    ) : (
                                      col.key === 'dataHora' ? `${frete.data} ${frete.horario}` :
                                      col.key === 'cliente' ? (
                                        <div className="flex items-center">
                                            <span className={`w-2.5 h-2.5 rounded-full mr-2 ${getStatusColor(frete.status)}`} title={frete.status}></span>
                                            <span className="font-medium cursor-pointer hover:text-blue-500 transition-colors truncate max-w-[150px]" onClick={() => handleClientClick(frete.cliente)}>{frete.cliente}</span>
                                            <button onClick={() => handleClientClick(frete.cliente)} className="ml-2 text-slate-400 hover:text-blue-500 transition-colors" title="Notas do Cliente">
                                                <i className="fas fa-sticky-note"></i>
                                            </button>
                                        </div>
                                      ) :
                                      col.key === 'sla' ? <CountdownTimer targetDate={frete.data} targetTime={frete.horario} /> :
                                      col.key === 'vrFrete' ? formatCurrency(frete[col.key as keyof Frete] as number) : 
                                      ((v) => (typeof v === 'object' ? (v === null ? '-' : null) : v ?? '-'))(frete[col.key as keyof Frete])
                                    )}
                                </td>
                            ))}
                            <td className={`px-4 py-3 flex items-center justify-center gap-2 sticky right-0 z-10 bg-white dark:bg-slate-800 group-hover:bg-blue-50 dark:group-hover:bg-slate-700/30 shadow-[-2px_0_5px_rgba(0,0,0,0.1)] ${isExcelMode ? 'border border-slate-300 dark:border-slate-600 border-l' : ''}`}>
                                <button onClick={() => onOpenDetailModal(frete)} className="p-1.5 text-blue-500 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-md transition-colors" title="Editar Detalhes"><PencilIcon className="w-4 h-4" /></button>
                                <button onClick={() => onDeleteFrete(frete.id)} className="p-1.5 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-md transition-colors" title="Apagar"><TrashIcon className="w-4 h-4" /></button>
                            </td>
                        </tr>
                    ))}
                    {/* Add New Row Button in Excel Mode */}
                    {isExcelMode && (
                        <tr>
                            <td colSpan={visibleColumns.length + 1} className="p-0 border border-slate-300 dark:border-slate-600">
                                <button 
                                    onClick={handleAddRow}
                                    className="w-full py-3 text-left px-4 text-slate-500 hover:text-blue-600 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors flex items-center gap-2"
                                >
                                    <PlusIcon className="w-4 h-4" /> Clique para adicionar nova linha...
                                </button>
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );

    const renderKanbanLayout = () => {
        const handleDragStart = (e: React.DragEvent<HTMLDivElement>, id: string) => {
            e.dataTransfer.setData("text/plain", id);
        };

        const handleDrop = (e: React.DragEvent<HTMLDivElement>, newStatus: string) => {
            e.preventDefault();
            const id = e.dataTransfer.getData("text/plain");
            const frete = fretes.find(f => f.id === id);
            if (frete && frete.status !== newStatus) {
                onUpdateFrete({ ...frete, status: newStatus, lastStatusChange: Date.now() });
            }
        };

        const handleEditColumn = (col: FreightColumn) => {
            setEditingColumnId(col.id);
            setEditingColumnTitle(col.title);
        };

        const saveColumnEdit = () => {
            if (editingColumnId) {
                const col = freightColumns.find(c => c.id === editingColumnId);
                if (col) {
                    updateFreightColumn({ ...col, title: editingColumnTitle });
                }
                setEditingColumnId(null);
            }
        };

        const changeColumnColor = (col: FreightColumn, colorClass: string) => {
            updateFreightColumn({ ...col, color: colorClass });
        };

        const saveNewColumn = () => {
            if (newColumnTitle.trim()) {
                addFreightColumn({ title: newColumnTitle, color: 'border-gray-500' });
                setNewColumnTitle('');
                setIsAddingColumn(false);
            }
        };

        return (
            <div className="flex-1 flex gap-4 overflow-x-auto pb-4">
                {freightColumns.map(column => (
                    <div 
                        key={column.id} 
                        className="bg-slate-100 dark:bg-slate-900/70 p-4 rounded-lg flex flex-col border border-slate-200 dark:border-slate-700 min-w-[280px] max-w-[320px]"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => handleDrop(e, column.id)}
                    >
                        <div className={`flex justify-between items-center mb-4 pb-2 border-b-2 ${column.color} relative group`}>
                            {editingColumnId === column.id ? (
                                <input 
                                    type="text" 
                                    value={editingColumnTitle} 
                                    onChange={(e) => setEditingColumnTitle(e.target.value)} 
                                    onBlur={saveColumnEdit} 
                                    onKeyDown={(e) => e.key === 'Enter' && saveColumnEdit()}
                                    className="bg-white dark:bg-slate-800 border border-blue-500 rounded px-2 py-1 text-sm font-bold text-slate-700 dark:text-slate-300 w-full"
                                    autoFocus
                                />
                            ) : (
                                <h4 
                                    className="font-semibold text-slate-700 dark:text-slate-300 text-sm cursor-pointer hover:text-blue-500 truncate" 
                                    onClick={() => handleEditColumn(column)}
                                    title="Clique para editar nome"
                                >
                                    {column.title}
                                </h4>
                            )}
                            
                            <div className="flex items-center gap-1">
                                <span className="bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold px-2 py-1 rounded-full">{(fretesByStatus[column.id] || []).length}</span>
                                <div className="relative group/menu">
                                    <button className="text-gray-400 hover:text-gray-200 p-1"><EllipsisHorizontalIcon className="w-4 h-4" /></button>
                                    <div className="absolute right-0 top-full mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded shadow-lg p-2 z-10 hidden group-hover/menu:block min-w-[120px]">
                                        <div className="text-xs font-bold text-slate-500 mb-1">Cor da Coluna</div>
                                        <div className="flex gap-1 flex-wrap mb-2">
                                            {['border-red-500', 'border-yellow-500', 'border-green-500', 'border-blue-500', 'border-purple-500', 'border-pink-500'].map(color => (
                                                <div 
                                                    key={color} 
                                                    className={`w-4 h-4 rounded-full cursor-pointer ${color.replace('border-', 'bg-')}`}
                                                    onClick={() => changeColumnColor(column, color)}
                                                ></div>
                                            ))}
                                        </div>
                                        <button 
                                            onClick={() => deleteFreightColumn(column.id)} 
                                            className="text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 w-full text-left px-2 py-1 rounded flex items-center gap-2"
                                        >
                                            <TrashIcon className="w-3 h-3" /> Remover Coluna
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto space-y-3 pr-1 -mr-1 custom-scrollbar min-h-[100px]">
                            {(fretesByStatus[column.id] || []).map(frete => (
                                <FreteCard 
                                    key={frete.id} 
                                    frete={frete} 
                                    onDragStart={handleDragStart} 
                                    onDragEnd={() => {}} 
                                    isDragging={false} 
                                    isAnyDragging={false} 
                                    onDeleteFrete={onDeleteFrete} 
                                    onUpdateFrete={onUpdateFrete} 
                                    onOpenDetailModal={onOpenDetailModal} 
                                    hasSlaBreach={false} 
                                    isJustDropped={false} 
                                    columns={freightColumns} // Pass columns for "Move to" feature
                                />
                            ))}
                        </div>
                    </div>
                ))}
                
                <div className="min-w-[280px] flex flex-col">
                    {isAddingColumn ? (
                        <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-lg border border-blue-500">
                            <input 
                                type="text" 
                                value={newColumnTitle}
                                onChange={(e) => setNewColumnTitle(e.target.value)}
                                placeholder="Nome da coluna..."
                                className="w-full p-2 text-sm rounded mb-2 border dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                                autoFocus
                                onKeyDown={(e) => e.key === 'Enter' && saveNewColumn()}
                            />
                            <div className="flex gap-2">
                                <button onClick={saveNewColumn} className="bg-blue-600 text-white px-3 py-1 rounded text-xs font-bold">Adicionar</button>
                                <button onClick={() => setIsAddingColumn(false)} className="text-gray-500 px-3 py-1 text-xs">Cancelar</button>
                            </div>
                        </div>
                    ) : (
                        <button 
                            onClick={() => setIsAddingColumn(true)}
                            className="w-full flex items-center justify-center bg-slate-100 dark:bg-slate-800 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-4 h-[100px]"
                            title="Adicionar Coluna"
                        >
                            <div className="flex flex-col items-center gap-2">
                                <PlusIcon className="w-6 h-6" />
                                <span className="text-sm font-semibold">Nova Coluna</span>
                            </div>
                        </button>
                    )}
                </div>
            </div>
        );
    };

    const renderGanttLayout = () => {
        const timeToPercent = (time: string) => {
            if(!time) return 0;
            const parts = time.split(':');
            const h = parseInt(parts[0], 10) || 0;
            const m = parseInt(parts[1], 10) || 0;
            const totalMinutes = h * 60 + m;
            return (totalMinutes / (24*60)) * 100;
        };

        return <div className="flex-1 overflow-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-900/30 rounded-lg">
             <div className="flex text-xs text-slate-400 mb-2 pl-[150px]">
                <span>00:00</span><span className="mx-auto">12:00</span><span>23:59</span>
             </div>
             {Object.entries(fretesByClient).map(([client, clientFretes]) => (
                <div key={client} className="grid grid-cols-[150px_1fr] items-center gap-4 group">
                    <div className="font-semibold text-sm text-slate-700 dark:text-slate-200 truncate text-right pr-2 border-r border-slate-300 dark:border-slate-600">{client}</div>
                    <div className="w-full bg-white dark:bg-slate-700/50 h-10 rounded-md relative shadow-inner overflow-hidden border border-slate-200 dark:border-slate-600">
                        {Array.isArray(clientFretes) && clientFretes.map((frete, i) => (
                             <div 
                                key={frete.id} 
                                className="absolute top-1 h-8 bg-blue-500/80 hover:bg-blue-600 dark:bg-blue-600/80 dark:hover:bg-blue-500 rounded-md flex items-center px-2 cursor-pointer transition-all hover:scale-105 hover:z-10 shadow-sm border border-blue-400" 
                                style={{ left: `${timeToPercent(frete.horario)}%`, width: '60px'}} 
                                title={`${frete.destino} @ ${frete.horario}`}
                                onClick={() => onOpenDetailModal(frete)}
                            >
                                 <span className="text-white text-[10px] font-bold truncate w-full text-center">{frete.horario}</span>
                            </div>
                        ))}
                    </div>
                </div>
             ))}
        </div>;
    };

    const renderPizzaLayout = () => {
        const total = fretes.length;
        const sortedData = Object.entries(dataByClient).sort((a, b) => (b[1] as number) - (a[1] as number)) as [string, number][];
        let accumulatedPercent = 0;
        const conicGradient = sortedData.map(([name, count], i: number) => {
            const countNum = count as number;
            const percent = (countNum / total) * 100;
            const color = chartColors[i % chartColors.length];
            const start = accumulatedPercent;
            accumulatedPercent += percent;
            return `${color} ${start}% ${accumulatedPercent}%`;
        }).join(', ');
        
        return <div className="flex-1 flex flex-col md:flex-row items-center justify-center gap-12 p-4">
            <div className="relative w-64 h-64 rounded-full shadow-xl transform hover:scale-105 transition-transform duration-500" style={{ background: `conic-gradient(${conicGradient})` }}>
                <div className="absolute inset-0 rounded-full border-4 border-white dark:border-slate-800 opacity-20"></div>
            </div>
            <div className="space-y-3 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700">
                <h4 className="font-bold text-slate-700 dark:text-slate-200 mb-2 border-b border-slate-200 dark:border-slate-600 pb-2">Distribuição por Cliente</h4>
                {sortedData.map(([name, count], i: number) => (
                    <div key={name} className="flex items-center gap-3">
                        <span className="w-4 h-4 rounded shadow-sm" style={{ backgroundColor: chartColors[i % chartColors.length] }} />
                        <span className="font-medium text-slate-700 dark:text-slate-200">{name}</span>
                        <span className="text-sm text-slate-500 dark:text-slate-400 ml-auto">({count} - {(((count as number)/total)*100).toFixed(1)}%)</span>
                    </div>
                ))}
            </div>
        </div>;
    };

    const renderBarraLayout = (orientation: 'horizontal' | 'vertical') => {
        const maxValue = Math.max(...(Object.values(dataByStatus) as number[]), 1);
        const columnsToRender = freightColumns;

        return orientation === 'vertical' ? (
             <div className="flex-1 flex items-end justify-around gap-6 p-8 border-l border-b border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/20 rounded-lg m-4 overflow-x-auto">
                {columnsToRender.map((col, i: number) => (
                    <div key={col.id} className="flex flex-col items-center gap-2 min-w-[100px] group">
                         <div className="text-sm font-bold text-slate-800 dark:text-white opacity-0 group-hover:opacity-100 transition-opacity transform -translate-y-2">{dataByStatus[col.id] || 0}</div>
                        <div className="w-full h-64 bg-slate-200 dark:bg-slate-800 rounded-t-lg flex items-end relative overflow-hidden">
                            <div className="w-full rounded-t-lg transition-all duration-1000 ease-out group-hover:brightness-110" style={{ height: `${((dataByStatus[col.id] || 0) / maxValue) * 100}%`, backgroundColor: chartColors[i % chartColors.length]}} />
                        </div>
                        <div className="text-xs font-semibold text-center text-slate-600 dark:text-slate-400 mt-2">{col.title}</div>
                    </div>
                ))}
             </div>
        ) : (
            <div className="flex-1 p-4 space-y-4 m-4 overflow-y-auto">
                {columnsToRender.map((col, i: number) => (
                    <div key={col.id} className="grid grid-cols-[150px_1fr_50px] items-center gap-4 group">
                        <div className="text-sm font-medium text-slate-600 dark:text-slate-300 truncate text-right">{col.title}</div>
                        <div className="w-full h-8 bg-slate-200 dark:bg-slate-800 rounded-r-lg overflow-hidden">
                             <div className="h-full rounded-r-lg transition-all duration-1000 ease-out group-hover:brightness-110 flex items-center px-2" style={{ width: `${((dataByStatus[col.id] || 0) / maxValue) * 100}%`, backgroundColor: chartColors[i % chartColors.length]}}>
                                 {(dataByStatus[col.id] || 0) > 0 && <span className="text-white text-xs font-bold">{dataByStatus[col.id]}</span>}
                             </div>
                        </div>
                    </div>
                ))}
            </div>
        )
    };

    const renderPontosLayout = () => {
         const maxX = Math.max(...pontosData.map(d => d.x), 1);
         const maxY = Math.max(...pontosData.map(d => d.y), 1);

        return <div className="flex-1 p-8 flex items-center justify-center bg-slate-50 dark:bg-slate-900/20 rounded-lg m-4">
            <div className="w-full h-96 bg-white dark:bg-slate-800 rounded-lg relative border-l-2 border-b-2 border-slate-400 dark:border-slate-500 shadow-inner">
                {pontosData.map((d, i: number) => (
                    <div key={i} className="absolute w-4 h-4 rounded-full opacity-70 hover:opacity-100 hover:scale-125 transition-all cursor-pointer border border-white dark:border-slate-900 shadow-sm" style={{
                        left: `${(d.x/maxX)*95}%`,
                        bottom: `${(d.y/maxY)*95}%`,
                        transform: 'translate(-50%, 50%)',
                        backgroundColor: chartColors[i % chartColors.length]
                    }} title={`${d.label} - Peso: ${d.x}kg, Frete: ${formatCurrency(d.y)}`}></div>
                ))}
                <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-sm font-bold text-slate-600 dark:text-slate-400">Peso da Carga (kg)</span>
                <span className="absolute -left-16 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-600 dark:text-slate-400 transform -rotate-90">Valor do Frete (R$)</span>
            </div>
        </div>
    };

    // Render Container Receipt directly as a "layout"
    const renderContainerReceipt = () => (
        <div className="p-4 bg-slate-50 dark:bg-slate-900/30 rounded-lg h-full overflow-auto">
            <ContainerReceipt />
        </div>
    );

    const renderLayout = () => {
        switch(layout) {
            case 'tabela': return renderTabelaLayout();
            case 'kanban': return renderKanbanLayout();
            case 'gantt': return renderGanttLayout();
            case 'pizza': return renderPizzaLayout();
            case 'barra-vertical': return renderBarraLayout('vertical');
            case 'barra-horizontal': return renderBarraLayout('horizontal');
            case 'pontos': return renderPontosLayout();
            case 'container-receipt': return renderContainerReceipt();
            default: return renderTabelaLayout();
        }
    };

    return (
        <>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm h-full flex flex-col">
                <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-4">
                    <div className="flex-1 w-full">
                        <h3 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-3 mb-3">
                            <TableCellsIcon className="w-7 h-7 text-blue-600 dark:text-blue-400" />
                            Planilha de Fretes Inteligente
                        </h3>
                         <LayoutSwitcher />
                    </div>
                    <div className="flex items-center gap-3 self-start md:self-center flex-wrap">
                         <button onClick={() => setIsExcelMode(!isExcelMode)} className={`flex items-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors border ${isExcelMode ? 'bg-green-600 text-white border-green-600' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600 hover:bg-slate-200 dark:hover:bg-slate-600'}`}>
                            {isExcelMode ? <i className="fas fa-check-square"></i> : <i className="fas fa-table"></i>} 
                            {isExcelMode ? 'Modo Excel Ativo' : 'Edição em Grade'}
                        </button>
                         <button onClick={() => setIsColumnModalOpen(true)} className="flex items-center gap-2 text-sm font-semibold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 px-4 py-2.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors border border-slate-200 dark:border-slate-600">
                            <AdjustmentsHorizontalIcon className="w-4 h-4" /> Colunas
                        </button>
                         <button onClick={handleSendEmail} className="flex items-center gap-2 text-sm font-semibold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 px-4 py-2.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors border border-slate-200 dark:border-slate-600">
                            <MailIcon className="w-4 h-4" /> Enviar Relatório
                        </button>
                        <button onClick={handleAddRow} className="flex items-center gap-2 text-sm font-bold bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
                            <PlusIcon className="w-5 h-5" /> Novo Frete
                        </button>
                    </div>
                </div>
                
                {/* Area de Visualização Principal */}
                <div className="flex-1 flex flex-col min-h-0 border-t border-slate-100 dark:border-slate-700 pt-4">
                    {renderLayout()}
                </div>
            </div>

            {/* Modais Auxiliares */}
            {notesModalClient && (
                <ClientNotesModal isOpen={!!notesModalClient} onClose={() => setNotesModalClient(null)} clientName={notesModalClient} notes={clientNotes} onAddClientNote={onAddClientNote} />
            )}
            {isColumnModalOpen && (
                <ColumnCustomizerModal isOpen={isColumnModalOpen} onClose={() => setIsColumnModalOpen(false)} columns={columns} onSave={handleSaveColumns} />
            )}
            {detailModalOpen && selectedFrete && (
                <FreightDetailModal 
                    isOpen={detailModalOpen} 
                    onClose={() => setDetailModalOpen(false)} 
                    frete={selectedFrete} 
                    onUpdateFrete={onUpdateFrete}
                    onOpenClientModal={() => {}}
                />
            )}
        </>
    );
};

export default FreightSheet;
