










import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { FinancialData, HistoryLog, OperationalEvent, RecordType, TabId, ReceivableRecord, CalendarEvent, HistoryItem as FreightHistoryItem, Vehicle, MaintenanceTask, Demand, STATUS_MAP, DemandStatus, Note, Contact, BuildingItem, ItemMessage, ItemAttachment, DriveFile, CompanySettings, FreightAnalysis, Frete, ClientNote, Client, StatusOperacional, FreightColumn, BusinessPartner } from '../types';
import * as apiService from '../services/apiService';

import * as chatService from '../services/chatService';

// Define themes
export const THEMES = {
    'default': { name: 'Deep Ocean', colors: {
        '--color-primary-val': '20 184 166',
        '--color-secondary-val': '59 130 246',
        '--color-success-val': '34 197 94',
        '--color-warning-val': '245 158 11',
        '--color-danger-val': '239 68 68',
        '--color-light-val': '248 250 252',
        '--color-bg-main-val': '15 23 42',
        '--color-bg-card-val': '30 41 59',
        '--color-gray-text-val': '148 163 184',
        '--color-border-color-val': '51 65 85',
    }},
    'sunset': { name: 'Sunset Glow', colors: {
        '--color-primary-val': '249 115 22',
        '--color-secondary-val': '168 85 247',
        '--color-success-val': '22 163 74',
        '--color-warning-val': '253 224 71',
        '--color-danger-val': '220 38 38',
        '--color-light-val': '241 245 249',
        '--color-bg-main-val': '2 6 23',
        '--color-bg-card-val': '30 27 75',
        '--color-gray-text-val': '156 163 175',
        '--color-border-color-val': '55 48 163',
    }},
    'emerald': { name: 'Emerald Forest', colors: {
        '--color-primary-val': '5 150 105',
        '--color-secondary-val': '14 165 233',
        '--color-success-val': '134 239 172',
        '--color-warning-val': '250 204 21',
        '--color-danger-val': '248 113 113',
        '--color-light-val': '240 253 244',
        '--color-bg-main-val': '4 20 20',
        '--color-bg-card-val': '1 40 40',
        '--color-gray-text-val': '163 173 184',
        '--color-border-color-val': '13 148 136',
    }},
    'cyberpunk': { name: 'Cyberpunk', colors: {
        '--color-primary-val': '255 0 120',    // Neon Pink
        '--color-secondary-val': '0 240 255',  // Electric Cyan
        '--color-success-val': '57 255 20',    // Neon Green
        '--color-warning-val': '255 230 0',    // High Voltage Yellow
        '--color-danger-val': '255 40 40',     // Laser Red
        '--color-light-val': '240 245 255',    // Cool White
        '--color-bg-main-val': '5 5 10',       // Deep Void Black
        '--color-bg-card-val': '20 20 35',     // Dark Tech Blue
        '--color-gray-text-val': '160 170 190', 
        '--color-border-color-val': '80 30 100', // Purple Border
    }},
    'neonGray': { name: 'Neon Gray', colors: {
        '--color-primary-val': '57 255 20',
        '--color-secondary-val': '214 69 255',
        '--color-success-val': '0 255 255',
        '--color-warning-val': '255 234 0',
        '--color-danger-val': '255 20 20',
        '--color-light-val': '237 242 247',
        '--color-bg-main-val': '26 32 44',
        '--color-bg-card-val': '45 55 72',
        '--color-gray-text-val': '160 174 192',
        '--color-border-color-val': '74 85 104',
    }},
};


// Central definition of the new sidebar menu structure
export const SIDEBAR_MENU_STRUCTURE = [
    {
        id: 'principal',
        titleKey: 'principal',
        icon: 'fa-home',
        items: [
            { id: 'dashboard', textKey: 'dashboard', icon: 'fa-tachometer-alt' },
            { id: 'operational-calendar', textKey: 'operationalCalendar', icon: 'fa-calendar-alt' }, // Moved here
        ],
    },
    {
        id: 'ecoFin',
        titleKey: 'ecoFin',
        icon: 'fa-dollar-sign',
        items: [
            { id: 'financial-entries', textKey: 'addRecord', icon: 'fa-plus-circle' },
            { id: 'transactions', textKey: 'movimentoFinanceiro', icon: 'fa-exchange-alt' },
            { id: 'faturamento-receita', textKey: 'faturamentoReceita', icon: 'fa-cash-register' },
            { id: 'custos-fixos', textKey: 'custosFixos', icon: 'fa-building' },
            { id: 'custos-variaveis', textKey: 'custosVariaveis', icon: 'fa-gas-pump' },
            { id: 'operational-report', textKey: 'operationalReport', icon: 'fa-chart-pie' }, // Moved here
            { id: 'cost-radar', textKey: 'costRadar', icon: 'fa-spider' }, // Moved here
            { id: 'account-delays', textKey: 'accountDelays', icon: 'fa-clock' }, // Moved here
            { id: 'interest-reports', textKey: 'interestReports', icon: 'fa-percent' }, // Moved here
            { id: 'reimbursement', textKey: 'reimbursement', icon: 'fa-file-signature' }, // Moved here
            { id: 'advnc-contabil', textKey: 'Painel Contábil', icon: 'fa-book-open' },
            { id: 'receipts', textKey: 'comprovantes', icon: 'fa-receipt' },
        ],
    },
    {
        id: 'ecoOpe',
        titleKey: 'ecoOpe',
        icon: 'fa-cogs',
        items: [
            { id: 'registration-control', textKey: 'controleCadastros', icon: 'fa-folder-plus' },
            { id: 'freight-sheet', textKey: 'freightSheet', icon: 'fa-table' },
            { id: 'freight-quotation', textKey: 'cotaViagens', icon: 'fa-calculator' },
            { id: 'briefing', textKey: 'chamadosAndamento', icon: 'fa-tasks' },
            { id: 'cadastro-motorista', textKey: 'driverRegistration', icon: 'fa-id-card-alt' },
            { id: 'cadastro-veiculos', textKey: 'vehicleRegistration', icon: 'fa-truck' },
            { id: 'cadastro-cliente', textKey: 'clientRegistration', icon: 'fa-user-tie' },
            { id: 'cadastro-oficinas', textKey: 'workshopRegistration', icon: 'fa-tools' },
            { id: 'cadastro-fornecedores', textKey: 'supplierRegistration', icon: 'fa-boxes' },
            { id: 'cadastro-prestadores', textKey: 'providerRegistration', icon: 'fa-handshake' },
            { id: 'fleet-control', textKey: 'frotaRota', icon: 'fa-truck-pickup' },
            { id: 'port-checklist', textKey: 'checklistPortuario', icon: 'fa-clipboard-check' },
            { id: 'cte-reader', textKey: 'leitorCte', icon: 'fa-barcode' },
            { id: 'container-receipt', textKey: 'reciboContainer', icon: 'fa-file-invoice-dollar' },
            { id: 'briefing-feedback', textKey: 'requisicoesRetornos', icon: 'fa-file-alt' },
            { id: 'gestao-predial', textKey: 'gestaoPredial', icon: 'fa-building' },
        ],
    },
    {
        id: 'ecoGente',
        titleKey: 'ecoGente',
        icon: 'fa-users',
        items: [
            { id: 'user-management', textKey: 'pessoasAcessos', icon: 'fa-users-cog' },
            { id: 'collaborator-registration', textKey: 'cadastroColaboradores', icon: 'fa-id-card' },
            { id: 'eco-note', textKey: 'centroNotas', icon: 'fa-sticky-note' },
            { id: 'eco-agenda', textKey: 'relacoesContatos', icon: 'fa-address-book' },
            { id: 'dados-gerais-pg', textKey: 'dadosGeraisPg', icon: 'fa-database' },
        ],
    },
    {
        id: 'ecoSites',
        titleKey: 'ecoSites',
        icon: 'fa-globe',
        items: [
            { id: 'site-imperio', textKey: 'siteImperio', icon: 'fa-oil-can' },
            { id: 'site-multiterminais', textKey: 'siteMultiterminais', icon: 'fa-ship' },
        ],
    },
    {
        id: 'ecoTech',
        titleKey: 'ecoTech',
        icon: 'fa-laptop-code',
        items: [
            { id: 'eco-drive', textKey: 'ecoDrive', icon: 'fab fa-google-drive' },
            { id: 'eco-ia', textKey: 'atualizacoesApp', icon: 'fa-robot' },
            { id: 'ocr-reader', textKey: 'leitorOcr', icon: 'fa-eye' },
            { id: 'history', textKey: 'logsSistema', icon: 'fa-history' },
        ],
    },
];


export interface Notification {
    id: number;
    message: string;
    type: 'info' | 'success' | 'warning' | 'danger';
}

type Layouts = { [key in TabId]?: string[] };
type HeaderBehavior = 'scroll' | 'sticky';

interface AppState {
    activeTab: TabId;
    setActiveTab: (tabId: TabId) => void;
    financialData: FinancialData;
    updateFinancialData: (type: RecordType, data: any[]) => void;
    addRecord: (type: string, record: any) => void;
    deleteRecord: (type: RecordType, id: number) => void;
    markAsPaid: (id: number) => void;
    history: HistoryLog[];
    logAction: (action: string) => void;
    clearHistory: () => void;
    operationalData: OperationalEvent[];
    setOperationalData: React.Dispatch<React.SetStateAction<OperationalEvent[]>>;
    calendarEvents: CalendarEvent[];
    addCalendarEvent: (event: Omit<CalendarEvent, 'id' | 'status' | 'justification' | 'completionDate'>) => void;
    completeCalendarEvent: (id: number, justification: string) => void;
    updateCalendarEvent: (event: CalendarEvent) => void;
    freightHistory: FreightHistoryItem[];
    addFreightQuotation: (quotation: FreightHistoryItem) => void;
    deleteFreightQuotation: (id: string) => void;
    freightAnalyses: FreightAnalysis[];
    addFreightAnalysis: (analysis: FreightAnalysis) => void;
    deleteFreightAnalysis: (id: string) => void;
    notifications: Notification[];
    addNotification: (notification: Omit<Notification, 'id'>) => void;
    dismissNotification: (id: number) => void;
    fleetData: Vehicle[];
    addVehicle: (vehicle: Omit<Vehicle, 'id'>) => void;
    updateVehicle: (vehicle: Vehicle) => void;
    deleteVehicle: (id: string) => void;
    maintenanceTasks: MaintenanceTask[];
    addMaintenanceTask: (task: Omit<MaintenanceTask, 'id'>) => void;
    updateMaintenanceTask: (task: MaintenanceTask) => void;
    deleteMaintenanceTask: (id: string) => void;
    demands: Demand[];
    setDemands: React.Dispatch<React.SetStateAction<Demand[]>>;
    columnTitles: Record<string, string>;
    setColumnTitles: React.Dispatch<React.SetStateAction<Record<string, string>>>;
    addKanbanColumn: (title: string) => void;
    removeKanbanColumn: (key: string) => void;
    isLayoutMode: boolean;
    setIsLayoutMode: (isLayoutMode: boolean) => void;
    layouts: Layouts;
    setLayouts: React.Dispatch<React.SetStateAction<Layouts>>;
    notes: Note[];
    addNote: (note: Omit<Note, 'id' | 'timestamp' | 'isLocked'>) => void;
    updateNote: (id: string, content: string) => void;
    deleteNote: (id: string) => void;
    toggleNoteLock: (id: string) => void;
    contacts: Contact[];
    addContact: (contact: Omit<Contact, 'id'>) => void;
    updateContact: (contact: Contact) => void;
    deleteContact: (contactId: string) => void;
    isSidebarPinned: boolean;
    setIsSidebarPinned: (isPinned: boolean) => void;
    headerBehavior: HeaderBehavior;
    setHeaderBehavior: (behavior: HeaderBehavior) => void;
    theme: string;
    setTheme: (themeName: string) => void;
    buildingItems: BuildingItem[];
    addBuildingItem: (item: Omit<BuildingItem, 'id' | 'createdAt'>) => void;
    updateBuildingItem: (item: BuildingItem) => void;
    deleteBuildingItem: (itemId: string) => void;
    itemMessages: ItemMessage[];
    addItemMessage: (message: Omit<ItemMessage, 'id' | 'createdAt'>) => void;
    itemAttachments: ItemAttachment[];
    addItemAttachment: (attachment: Omit<ItemAttachment, 'id'>) => void;
    deleteItemAttachment: (attachmentId: string) => void;
    // FIX: Add state for Music Player
    isMusicPlayerOpen: boolean;
    setIsMusicPlayerOpen: (isOpen: boolean) => void;
    isMusicPlayerMinimized: boolean;
    setIsMusicPlayerMinimized: (isMinimized: boolean) => void;
    // FIX: Add state and functions for the new Eco Drive feature.
    driveFiles: DriveFile[];
    uploadFile: (file: File) => Promise<void>;
    deleteFile: (fileId: string) => Promise<void>;
    resetLayout: (tabId: TabId) => void;
    companySettings: CompanySettings;
    updateCompanySettings: (settings: CompanySettings) => void;
    // Freight Sheet State
    freightSheetData: Frete[];
    addFreightSheetItem: (item: Omit<Frete, 'id'>) => void;
    updateFreightSheetItem: (item: Frete) => void;
    deleteFreightSheetItem: (id: string) => void;
    // Client Notes
    clientNotes: ClientNote[];
    addClientNote: (note: ClientNote) => void;
    clients: Client[];
    addClient: (client: Client) => void;
    // Freight Board Columns
    freightColumns: FreightColumn[];
    addFreightColumn: (column: Omit<FreightColumn, 'id'>) => void;
    updateFreightColumn: (column: FreightColumn) => void;
    deleteFreightColumn: (id: string) => void;
    // Typography
    fontSize: string;
    setFontSize: (size: string) => void;
    fontFamily: string;
    setFontFamily: (family: string) => void;
    // Partners (Clients, Suppliers, etc)
    partners: BusinessPartner[];
    addPartner: (partner: Omit<BusinessPartner, 'id'>) => void;
    updatePartner: (partner: BusinessPartner) => void;
    deletePartner: (id: string) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [activeTab, setActiveTabState] = useState<TabId>('transactions');
    const [financialData, setFinancialData] = useState<FinancialData>({ fixedCosts: [], variableCosts: [], revenues: [], receivables: [] });
    const [operationalData, setOperationalData] = useState<OperationalEvent[]>([]);
    const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
    const [history, setHistory] = useState<HistoryLog[]>([]);
    const [freightHistory, setFreightHistory] = useState<FreightHistoryItem[]>([]);
    const [freightAnalyses, setFreightAnalyses] = useState<FreightAnalysis[]>([]);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [notifiedEventIds, setNotifiedEventIds] = useState<Set<number>>(new Set());
    const [fleetData, setFleetData] = useState<Vehicle[]>([]);
    const [maintenanceTasks, setMaintenanceTasks] = useState<MaintenanceTask[]>([]);
    const [demands, setDemands] = useState<Demand[]>([]);
    const [columnTitles, setColumnTitles] = useState<Record<string, string>>(STATUS_MAP);
    // Set isLayoutMode to true by default as requested
    const [isLayoutMode, setIsLayoutMode] = useState(true);
    const [layouts, setLayouts] = useState<Layouts>({});
    const [notes, setNotes] = useState<Note[]>([]);
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [isSidebarPinned, setIsSidebarPinnedState] = useState(false);
    const [headerBehavior, setHeaderBehaviorState] = useState<HeaderBehavior>('scroll');
    const [theme, setThemeState] = useState('default');
    const [buildingItems, setBuildingItems] = useState<BuildingItem[]>([]);
    const [itemMessages, setItemMessages] = useState<ItemMessage[]>([]);
    const [itemAttachments, setItemAttachments] = useState<ItemAttachment[]>([]);
    // FIX: Added state for Music Player component to fix missing property errors.
    const [isMusicPlayerOpen, setIsMusicPlayerOpen] = useState(false);
    const [isMusicPlayerMinimized, setIsMusicPlayerMinimized] = useState(false);
    // FIX: Added state for the new Eco Drive feature.
    const [driveFiles, setDriveFiles] = useState<DriveFile[]>([]);
    const [companySettings, setCompanySettings] = useState<CompanySettings>({
        companyName: 'Minha Empresa Logística',
        cnpj: '',
        address: '',
        city: '',
        state: '',
        taxRegime: 'Simples Nacional',
        defaultTaxRate: 6,
        systemCurrency: 'BRL'
    });
    const [freightSheetData, setFreightSheetData] = useState<Frete[]>([]);
    const [clientNotes, setClientNotes] = useState<ClientNote[]>([]);
    const [clients, setClients] = useState<Client[]>([]);
    const [partners, setPartners] = useState<BusinessPartner[]>([]);
    
    const defaultFreightColumns: FreightColumn[] = [
        { id: 'Aguardando Alocação', title: '1. Aguardando Alocação', color: 'border-yellow-500' },
        { id: 'Em Rota / Coletando', title: '2. Em Rota / Coletando', color: 'border-blue-500' },
        { id: 'Em Trânsito', title: '3. Em Trânsito', color: 'border-purple-500' },
        { id: 'Pendente de Entrega', title: '4. Pendente de Entrega', color: 'border-orange-500' },
        { id: 'Fechamento / Faturamento', title: '5. Fechamento / Faturamento', color: 'border-green-500' },
    ];
    const [freightColumns, setFreightColumns] = useState<FreightColumn[]>(defaultFreightColumns);
    
    const [fontSize, setFontSizeState] = useState('100%');
    const [fontFamily, setFontFamilyState] = useState('Segoe UI, sans-serif');


    const dismissNotification = (id: number) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    const addNotification = useCallback((notification: Omit<Notification, 'id'>) => {
        const newNotification = { ...notification, id: Date.now() };
        setNotifications(prev => [newNotification, ...prev].slice(0, 5));
        
        setTimeout(() => {
            dismissNotification(newNotification.id);
        }, 7000);
    }, []);

    useEffect(() => {
        // Firebase initialization is removed to prevent connection errors with incompatible backends.
        chatService.initializeFirebase();
    }, []);

    
    useEffect(() => {
        const checkReminders = () => {
            const now = new Date();
            calendarEvents.forEach(event => {
                if (event.status === 'pending' && event.reminderMinutes && !notifiedEventIds.has(event.id)) {
                    const dueDate = new Date(event.dueDate + 'T23:59:59Z');
                    const reminderDateTime = new Date(dueDate.getTime() - event.reminderMinutes * 60 * 1000);

                    if (now >= reminderDateTime) {
                        addNotification({
                            message: `Lembrete: Conta '${event.description}' vence em breve.`,
                            type: 'warning'
                        });
                        setNotifiedEventIds(prev => new Set(prev).add(event.id));
                    }
                }
            });
        };

        const interval = setInterval(checkReminders, 30000);
        return () => clearInterval(interval);
    }, [calendarEvents, notifiedEventIds, addNotification]);

    const applyTheme = (themeName: string) => {
        const themeData = THEMES[themeName as keyof typeof THEMES] || THEMES['default'];
        Object.entries(themeData.colors).forEach(([key, value]) => {
            document.documentElement.style.setProperty(key, value);
        });
    };
    
    const applyTypography = (size: string, family: string) => {
        document.documentElement.style.fontSize = size;
        document.body.style.fontFamily = family;
    };

    useEffect(() => {
        const loadData = async () => {
            setFinancialData(await apiService.getData('portFinancialData', { fixedCosts: [], variableCosts: [], revenues: [], receivables: [] }));
            setOperationalData(await apiService.getData('portOperationalData', []));
            setCalendarEvents(await apiService.getData('portCalendarEvents', []));
            setFreightHistory(await apiService.getData('portFreightHistory', []));
            setFreightAnalyses(await apiService.getData('ecolog-freight-analyses', []));
            setFleetData(await apiService.getData('portFleetData', []));
            setMaintenanceTasks(await apiService.getData('portMaintenanceTasks', []));
            setDemands(await apiService.getData('portDemands', []));
            setColumnTitles(await apiService.getData('portColumnTitles', STATUS_MAP));
            setLayouts(await apiService.getData('ecolog-layouts', {}));
            setNotes(await apiService.getData('portNotes', []));
            setContacts(await apiService.getData('ecolog-contacts', []));
            setIsSidebarPinnedState(await apiService.getData('ecolog-sidebar-pinned', false));
            setHeaderBehaviorState(await apiService.getData('ecolog-header-behavior', 'scroll'));
            const savedTheme = await apiService.getData('ecolog-theme', 'default');
            applyTheme(savedTheme);
            setThemeState(savedTheme);
            setBuildingItems(await apiService.getData('ecolog-buildingItems', []));
            setItemMessages(await apiService.getData('ecolog-itemMessages', []));
            setItemAttachments(await apiService.getData('ecolog-itemAttachments', []));
            setDriveFiles(await apiService.getData('ecolog-drive-files', []));
            setCompanySettings(await apiService.getData('ecolog-company-settings', companySettings));
            setFreightSheetData(await apiService.getData('ecolog-freight-sheet', []));
            setClientNotes(await apiService.getData('ecolog-client-notes', []));
            setClients(await apiService.getData('ecolog-clients', []));
            setFreightColumns(await apiService.getData('ecolog-freight-columns', defaultFreightColumns));
            setPartners(await apiService.getData('ecolog-partners', []));
            
            const savedFontSize = await apiService.getData('ecolog-font-size', '100%');
            const savedFontFamily = await apiService.getData('ecolog-font-family', 'Segoe UI, sans-serif');
            setFontSizeState(savedFontSize);
            setFontFamilyState(savedFontFamily);
            applyTypography(savedFontSize, savedFontFamily);
        };
        loadData();
    }, []);
    
    useEffect(() => { apiService.saveData('portFinancialData', financialData); }, [financialData]);
    useEffect(() => { apiService.saveData('portOperationalData', operationalData); }, [operationalData]);
    useEffect(() => { apiService.saveData('portCalendarEvents', calendarEvents); }, [calendarEvents]);
    useEffect(() => { apiService.saveData('portFreightHistory', freightHistory); }, [freightHistory]);
    useEffect(() => { apiService.saveData('ecolog-freight-analyses', freightAnalyses); }, [freightAnalyses]);
    useEffect(() => { apiService.saveData('portFleetData', fleetData); }, [fleetData]);
    useEffect(() => { apiService.saveData('portMaintenanceTasks', maintenanceTasks); }, [maintenanceTasks]);
    useEffect(() => { apiService.saveData('portDemands', demands); }, [demands]);
    useEffect(() => { apiService.saveData('portColumnTitles', columnTitles); }, [columnTitles]);
    useEffect(() => { apiService.saveData('ecolog-layouts', layouts); }, [layouts]);
    useEffect(() => { apiService.saveData('portNotes', notes); }, [notes]);
    useEffect(() => { apiService.saveData('ecolog-contacts', contacts); }, [contacts]);
    useEffect(() => { apiService.saveData('ecolog-sidebar-pinned', isSidebarPinned); }, [isSidebarPinned]);
    useEffect(() => { apiService.saveData('ecolog-header-behavior', headerBehavior); }, [headerBehavior]);
    useEffect(() => { apiService.saveData('ecolog-theme', theme); }, [theme]);
    useEffect(() => { apiService.saveData('ecolog-buildingItems', buildingItems); }, [buildingItems]);
    useEffect(() => { apiService.saveData('ecolog-itemMessages', itemMessages); }, [itemMessages]);
    useEffect(() => { apiService.saveData('ecolog-itemAttachments', itemAttachments); }, [itemAttachments]);
    useEffect(() => { apiService.saveData('ecolog-drive-files', driveFiles); }, [driveFiles]);
    useEffect(() => { apiService.saveData('ecolog-company-settings', companySettings); }, [companySettings]);
    useEffect(() => { apiService.saveData('ecolog-freight-sheet', freightSheetData); }, [freightSheetData]);
    useEffect(() => { apiService.saveData('ecolog-client-notes', clientNotes); }, [clientNotes]);
    useEffect(() => { apiService.saveData('ecolog-clients', clients); }, [clients]);
    useEffect(() => { apiService.saveData('ecolog-freight-columns', freightColumns); }, [freightColumns]);
    useEffect(() => { apiService.saveData('ecolog-font-size', fontSize); }, [fontSize]);
    useEffect(() => { apiService.saveData('ecolog-font-family', fontFamily); }, [fontFamily]);
    useEffect(() => { apiService.saveData('ecolog-partners', partners); }, [partners]);

    const logAction = useCallback((action: string) => {
        // Firebase logging is disabled due to backend configuration issues.
        // The action is logged to the console for debugging purposes.
        console.log(`[LOG] ${new Date().toISOString()}: ${action}`);
    }, []);

    const setActiveTab = useCallback((tabId: TabId) => {
        logAction(`Navegou para a aba: ${tabId}`);
        setActiveTabState(tabId);
    }, [logAction]);

    const clearHistory = useCallback(async () => {
        addNotification({ message: 'A funcionalidade de histórico do sistema (baseada em nuvem) está desativada.', type: 'warning' });
    }, [addNotification]);

    const updateFinancialData = useCallback((type: RecordType, data: any[]) => {
        setFinancialData(prev => ({ ...prev, [type]: data }));
    }, []);

    const addRecord = useCallback(async (type: string, record: any) => {
        const updatedData = await apiService.addFinancialRecord(type, record);
        setFinancialData(updatedData);
        logAction(`Registro adicionado: ${record.name} em ${type}`);
    }, [logAction]);

    const deleteRecord = useCallback(async (type: RecordType, id: number) => {
        const updatedData = await apiService.deleteFinancialRecord(type, id);
        setFinancialData(updatedData);
        logAction(`Registro deletado: ID ${id} de ${type}`);
    }, [logAction]);

    const markAsPaid = useCallback(async (id: number) => {
        const updatedData = await apiService.markReceivableAsPaid(id);
        setFinancialData(updatedData);
        logAction(`Conta a receber ID ${id} marcada como paga.`);
    }, [logAction]);

    const addCalendarEvent = useCallback(async (event: Omit<CalendarEvent, 'id' | 'status' | 'justification' | 'completionDate'>) => {
        const updatedEvents = await apiService.addCalendarEvent(event);
        setCalendarEvents(updatedEvents);
        logAction(`Evento do calendário adicionado: ${event.description}`);
    }, [logAction]);
    
    const completeCalendarEvent = useCallback(async (id: number, justification: string) => {
        const updatedEvents = await apiService.completeCalendarEvent(id, justification);
        setCalendarEvents(updatedEvents);
        logAction(`Evento do calendário completado: ID ${id}`);
    }, [logAction]);
    
    const updateCalendarEvent = useCallback(async (event: CalendarEvent) => {
        const updatedEvents = await apiService.updateCalendarEvent(event);
        setCalendarEvents(updatedEvents);
        logAction(`Evento do calendário atualizado: ${event.description}`);
    }, [logAction]);

    const addFreightQuotation = useCallback(async (quotation: FreightHistoryItem) => {
        const updatedHistory = await apiService.addFreightQuotation(quotation);
        setFreightHistory(updatedHistory);
    }, []);
    
    const deleteFreightQuotation = useCallback(async (id: string) => {
        const updatedHistory = await apiService.deleteFreightQuotation(id);
        setFreightHistory(updatedHistory);
    }, []);

    const addFreightAnalysis = useCallback(async (analysis: FreightAnalysis) => {
        const updatedAnalyses = await apiService.addFreightAnalysis(analysis);
        setFreightAnalyses(updatedAnalyses);
        logAction(`Análise de frete salva para ${analysis.clientName}`);
        addNotification({ message: 'Cotação salva no histórico.', type: 'success' });
    }, [logAction, addNotification]);

    const deleteFreightAnalysis = useCallback(async (id: string) => {
        const updatedAnalyses = await apiService.deleteFreightAnalysis(id);
        setFreightAnalyses(updatedAnalyses);
        logAction(`Análise de frete deletada.`);
        addNotification({ message: 'Cotação removida do histórico.', type: 'info' });
    }, [logAction, addNotification]);
    
    const addVehicle = useCallback(async (vehicle: Omit<Vehicle, 'id'>) => {
        const updatedData = await apiService.addVehicle(vehicle);
        setFleetData(updatedData);
    }, []);

    const updateVehicle = useCallback(async (vehicle: Vehicle) => {
        const updatedData = await apiService.updateVehicle(vehicle);
        setFleetData(updatedData);
    }, []);

    const deleteVehicle = useCallback(async (id: string) => {
        const updatedData = await apiService.deleteVehicle(id);
        setFleetData(updatedData);
    }, []);

    const addMaintenanceTask = useCallback(async (task: Omit<MaintenanceTask, 'id'>) => {
        const updatedData = await apiService.addMaintenanceTask(task);
        setMaintenanceTasks(updatedData);
    }, []);
    
    const updateMaintenanceTask = useCallback(async (task: MaintenanceTask) => {
        const updatedData = await apiService.updateMaintenanceTask(task);
        setMaintenanceTasks(updatedData);
    }, []);
    
    const deleteMaintenanceTask = useCallback(async (id: string) => {
        const updatedData = await apiService.deleteMaintenanceTask(id);
        setMaintenanceTasks(updatedData);
    }, []);
    
    const addNote = useCallback(async (note: Omit<Note, 'id' | 'timestamp' | 'isLocked'>) => {
        const updatedNotes = await apiService.addNote(note);
        setNotes(updatedNotes);
    }, []);
    
    const updateNote = useCallback(async (id: string, content: string) => {
        const updatedNotes = await apiService.updateNote(id, content);
        setNotes(updatedNotes);
    }, []);

    const deleteNote = useCallback(async (id: string) => {
        const updatedNotes = await apiService.deleteNote(id);
        setNotes(updatedNotes);
    }, []);

    const toggleNoteLock = useCallback(async (id: string) => {
        const updatedNotes = await apiService.toggleNoteLock(id);
        setNotes(updatedNotes);
    }, []);

    const addContact = useCallback(async (contact: Omit<Contact, 'id'>) => {
        const contacts = await apiService.getData<Contact[]>('ecolog-contacts', []);
        const newContact: Contact = { ...contact, id: `contact-${Date.now()}` };
        const updatedContacts = [...contacts, newContact];
        await apiService.saveData('ecolog-contacts', updatedContacts);
        setContacts(updatedContacts);
    }, []);

    const updateContact = useCallback(async (contact: Contact) => {
        const contacts = await apiService.getData<Contact[]>('ecolog-contacts', []);
        const updatedContacts = contacts.map(c => c.id === contact.id ? contact : c);
        await apiService.saveData('ecolog-contacts', updatedContacts);
        setContacts(updatedContacts);
    }, []);

    const deleteContact = useCallback(async (contactId: string) => {
        const contacts = await apiService.getData<Contact[]>('ecolog-contacts', []);
        const updatedContacts = contacts.filter(c => c.id !== contactId);
        await apiService.saveData('ecolog-contacts', updatedContacts);
        setContacts(updatedContacts);
    }, []);

    const setIsSidebarPinned = useCallback((isPinned: boolean) => {
        setIsSidebarPinnedState(isPinned);
    }, []);

    const setHeaderBehavior = useCallback((behavior: HeaderBehavior) => {
        setHeaderBehaviorState(behavior);
    }, []);

    const setTheme = useCallback((themeName: string) => {
        applyTheme(themeName);
        setThemeState(themeName);
    }, []);
    
    const setFontSize = useCallback((size: string) => {
        setFontSizeState(size);
        applyTypography(size, fontFamily);
    }, [fontFamily]);

    const setFontFamily = useCallback((family: string) => {
        setFontFamilyState(family);
        applyTypography(fontSize, family);
    }, [fontSize]);

    
    const addBuildingItem = useCallback(async (item: Omit<BuildingItem, 'id' | 'createdAt'>) => {
        const newItem: BuildingItem = { 
            ...item, 
            id: `item-${Date.now()}`,
            createdAt: new Date().toISOString()
        };
        setBuildingItems(prev => [newItem, ...prev]);
        logAction(`Item Predial adicionado: ${item.description}`);
    }, [logAction]);

    const updateBuildingItem = useCallback(async (item: BuildingItem) => {
        setBuildingItems(prev => prev.map(i => i.id === item.id ? item : i));
        logAction(`Item Predial atualizado: ${item.description}`);
    }, [logAction]);
    
    const deleteBuildingItem = useCallback(async (itemId: string) => {
        const itemToDelete = buildingItems.find(i => i.id === itemId);
        setBuildingItems(prev => prev.filter(i => i.id !== itemId));
        // Also delete related messages and attachments
        setItemMessages(prev => prev.filter(m => m.itemId !== itemId));
        setItemAttachments(prev => prev.filter(a => a.itemId !== itemId));
        if (itemToDelete) {
            logAction(`Item Predial removido: ${itemToDelete.description}`);
        }
    }, [logAction, buildingItems]);
    
    const addItemMessage = useCallback(async (message: Omit<ItemMessage, 'id' | 'createdAt'>) => {
        const newMessage: ItemMessage = { 
            ...message, 
            id: `msg-${Date.now()}`,
            createdAt: new Date().toISOString()
        };
        setItemMessages(prev => [newMessage, ...prev]);
        logAction(`Mensagem adicionada ao item ${message.itemId}`);
    }, [logAction]);

    const addItemAttachment = useCallback(async (attachment: Omit<ItemAttachment, 'id'>) => {
        const newAttachment: ItemAttachment = { 
            ...attachment, 
            id: `att-${Date.now()}`
        };
        setItemAttachments(prev => [newAttachment, ...prev]);
        logAction(`Anexo adicionado ao item ${attachment.itemId}`);
    }, [logAction]);
    
    const deleteItemAttachment = useCallback(async (attachmentId: string) => {
        const attToDelete = itemAttachments.find(a => a.id === attachmentId);
        setItemAttachments(prev => prev.filter(a => a.id !== attachmentId));
        if (attToDelete) {
            logAction(`Anexo removido: ${attToDelete.fileName}`);
        }
    }, [logAction, itemAttachments]);

    // FIX: Added functions for the new Eco Drive feature.
    const uploadFile = useCallback(async (file: File) => {
        addNotification({ message: `Simulando upload de ${file.name}...`, type: 'info' });
        await new Promise(res => setTimeout(res, 1500)); // Simulate network delay

        const newFile: DriveFile = {
            id: `drive-${Date.now()}`,
            name: file.name,
            size: file.size,
            type: file.type,
            uploadedAt: new Date().toISOString(),
            url: `https://example.com/mock-drive/view/${encodeURIComponent(file.name)}`
        };

        setDriveFiles(prev => [newFile, ...prev]);
        logAction(`Arquivo enviado para o Drive: ${file.name}`);
        addNotification({ message: `${file.name} foi enviado com sucesso!`, type: 'success' });
    }, [addNotification, logAction]);

    const deleteFile = useCallback(async (fileId: string) => {
        const fileName = driveFiles.find(f => f.id === fileId)?.name || 'Arquivo';
        setDriveFiles(prev => prev.filter(f => f.id !== fileId));
        logAction(`Arquivo deletado do Drive: ${fileName}`);
        addNotification({ message: `${fileName} foi excluído.`, type: 'info' });
    }, [addNotification, logAction, driveFiles]);

    const resetLayout = useCallback((tabId: TabId) => {
        setLayouts(prev => {
            const newLayouts = { ...prev };
            delete newLayouts[tabId];
            return newLayouts;
        });
        logAction(`Layout da aba ${tabId} restaurado para o padrão.`);
        addNotification({ message: 'Layout da página restaurado para o padrão.', type: 'info' });
    }, [addNotification, logAction]);

    const updateCompanySettings = useCallback((settings: CompanySettings) => {
        setCompanySettings(settings);
        logAction('Configurações da empresa atualizadas.');
        addNotification({ message: 'Configurações salvas com sucesso.', type: 'success' });
    }, [addNotification, logAction]);

    // Freight Sheet Functions
    const addFreightSheetItem = useCallback((item: Omit<Frete, 'id'>) => {
        const newItem = { ...item, id: `frete-${Date.now()}` };
        setFreightSheetData(prev => [newItem, ...prev]);
        logAction(`Novo frete registrado: ${item.container}`);
    }, [logAction]);

    const updateFreightSheetItem = useCallback((item: Frete) => {
        setFreightSheetData(prev => prev.map(f => f.id === item.id ? item : f));
        logAction(`Frete atualizado: ${item.container}`);
    }, [logAction]);

    const deleteFreightSheetItem = useCallback((id: string) => {
        setFreightSheetData(prev => prev.filter(f => f.id !== id));
        logAction(`Frete removido: ${id}`);
    }, [logAction]);

    const addClientNote = useCallback((note: ClientNote) => {
        setClientNotes(prev => [...prev, note]);
        logAction(`Nova nota para cliente ${note.clientName}`);
    }, [logAction]);

    const addClient = useCallback((client: Client) => {
        setClients(prev => [...prev, client]);
        logAction(`Cliente adicionado: ${client.name}`);
    }, [logAction]);

    const addFreightColumn = useCallback((column: Omit<FreightColumn, 'id'>) => {
        const newColumn: FreightColumn = { ...column, id: `col-${Date.now()}` };
        setFreightColumns(prev => [...prev, newColumn]);
        logAction(`Coluna do quadro de fretes adicionada: ${column.title}`);
    }, [logAction]);

    const updateFreightColumn = useCallback((column: FreightColumn) => {
        setFreightColumns(prev => prev.map(c => c.id === column.id ? column : c));
        logAction(`Coluna do quadro de fretes atualizada: ${column.title}`);
    }, [logAction]);

    const deleteFreightColumn = useCallback((id: string) => {
        setFreightColumns(prev => prev.filter(c => c.id !== id));
        logAction(`Coluna do quadro de fretes removida: ${id}`);
    }, [logAction]);

    const addKanbanColumn = useCallback((title: string) => {
        const key = title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
        setColumnTitles(prev => {
            if (prev[key]) {
                addNotification({ message: 'Uma coluna com este nome já existe.', type: 'warning' });
                return prev;
            }
            logAction(`Nova coluna Kanban adicionada: ${title}`);
            return { ...prev, [key]: title };
        });
    }, [logAction, addNotification]);

    const removeKanbanColumn = useCallback((key: string) => {
        setColumnTitles(prev => {
            const newTitles = { ...prev };
            delete newTitles[key];
            logAction(`Coluna Kanban removida: ${prev[key]}`);
            return newTitles;
        });
    }, [logAction]);

    const addPartner = useCallback((partner: Omit<BusinessPartner, 'id'>) => {
        const newPartner: BusinessPartner = { ...partner, id: `partner-${Date.now()}` };
        setPartners(prev => [...prev, newPartner]);
        logAction(`Novo parceiro registrado: ${partner.name} (${partner.type})`);
        addNotification({ message: `${partner.name} registrado com sucesso.`, type: 'success' });
    }, [logAction, addNotification]);

    const updatePartner = useCallback((partner: BusinessPartner) => {
        setPartners(prev => prev.map(p => p.id === partner.id ? partner : p));
        logAction(`Parceiro atualizado: ${partner.name}`);
        addNotification({ message: `${partner.name} atualizado com sucesso.`, type: 'success' });
    }, [logAction, addNotification]);

    const deletePartner = useCallback((id: string) => {
        setPartners(prev => prev.filter(p => p.id !== id));
        logAction(`Parceiro removido: ${id}`);
        addNotification({ message: 'Registro removido.', type: 'info' });
    }, [logAction, addNotification]);

    const value: AppState = {
        activeTab, setActiveTab,
        financialData, updateFinancialData, addRecord, deleteRecord, markAsPaid,
        history, logAction, clearHistory,
        operationalData, setOperationalData,
        calendarEvents, addCalendarEvent, completeCalendarEvent, updateCalendarEvent,
        freightHistory, addFreightQuotation, deleteFreightQuotation,
        freightAnalyses, addFreightAnalysis, deleteFreightAnalysis,
        notifications, addNotification, dismissNotification,
        fleetData, addVehicle, updateVehicle, deleteVehicle,
        maintenanceTasks, addMaintenanceTask, updateMaintenanceTask, deleteMaintenanceTask,
        demands, setDemands,
        columnTitles, setColumnTitles, addKanbanColumn, removeKanbanColumn,
        isLayoutMode, setIsLayoutMode,
        layouts, setLayouts,
        notes, addNote, updateNote, deleteNote, toggleNoteLock,
        contacts, addContact, updateContact, deleteContact,
        isSidebarPinned, setIsSidebarPinned,
        headerBehavior, setHeaderBehavior,
        theme, setTheme,
        buildingItems, addBuildingItem, updateBuildingItem, deleteBuildingItem,
        itemMessages, addItemMessage,
        itemAttachments, addItemAttachment, deleteItemAttachment,
        // FIX: Add state for Music Player to context
        isMusicPlayerOpen,
        setIsMusicPlayerOpen,
        isMusicPlayerMinimized,
        setIsMusicPlayerMinimized,
        // FIX: Add state and functions for Eco Drive to context.
        driveFiles,
        uploadFile,
        deleteFile,
        resetLayout,
        companySettings,
        updateCompanySettings,
        // Freight Sheet
        freightSheetData,
        addFreightSheetItem,
        updateFreightSheetItem,
        deleteFreightSheetItem,
        // Client Notes
        clientNotes,
        addClientNote,
        clients,
        addClient,
        // Freight Columns
        freightColumns,
        addFreightColumn,
        updateFreightColumn,
        deleteFreightColumn,
        // Typography
        fontSize,
        setFontSize,
        fontFamily,
        setFontFamily,
        // Partners
        partners,
        addPartner,
        updatePartner,
        deletePartner,
    };

    return React.createElement(AppContext.Provider, { value }, children);
};

export const useAppStore = (): AppState => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppStore must be used within an AppProvider');
    }
    return context;
};