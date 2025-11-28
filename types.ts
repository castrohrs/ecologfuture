

















export type ContactCategory = 'Red' | 'Black' | 'Blue' | 'Green';

export interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string;
  category: ContactCategory;
  nextAppointment?: string; // ISO Date string for scheduling
}

// FIX: Added 'eco-drive', 'conexao' and other missing tabs to create a dedicated tab for the file manager and other features.
export type TabId = 'dashboard' | 'transactions' | 'receipts' | 'operacional' | 'history' | 'freight-quotation' | 'freight-sheet' | 'briefing' | 'briefing-feedback' | 'fleet-control' | 'user-management' | 'eco-ia' | 'eco-note' | 'cte-reader' | 'container-receipt' | 'port-checklist' | 'tech-checklist-standalone' | 'tech-url-shortener' | 'tech-html-reader' | 'eco-agenda' | 'tech-container-board' | 'realtime-hub' | 'financial-entries' | 'eco-drive' | 'gestao-predial' | 'dados-gerais-pg' | 'faturamento-receita' | 'custos-fixos' | 'custos-variaveis' | 'advnc-contabil' | 'operational-calendar' | 'operational-report' | 'cost-radar' | 'account-delays' | 'interest-reports' | 'reimbursement' | 'collaborator-registration' | 'ocr-reader' | 'internal-chat' | 'conexao' | 'cadastro-motorista' | 'cadastro-veiculos' | 'cadastro-cliente' | 'cadastro-oficinas' | 'cadastro-fornecedores' | 'cadastro-prestadores' | 'registration-control' | 'site-imperio' | 'site-multiterminais';

export type Role = 'Admin' | 'User';

export type Sector = 'OpsMind' | 'FlowCapital' | 'NeuroTech' | 'IdeaForge';

export interface User {
    id: string;
    name: string;
    matricula: string;
    phone: string;
    role: Role;
    sector: Sector;
    password?: string;
}

export interface CompanySettings {
    companyName: string;
    cnpj: string;
    address: string;
    city: string;
    state: string;
    taxRegime: 'Simples Nacional' | 'Lucro Presumido' | 'Lucro Real';
    defaultTaxRate: number;
    systemCurrency: string;
}

export interface FinancialRecord {
    id: number;
    name: string;
    description: string;
    category: string;
    value: number;
    date: string; // YYYY-MM-DD
    attachment?: string;
    observation?: string;
}

export interface RevenueRecord {
    id: number;
    name: string;
    description: string;
    client: string;
    value: number;
    date: string; // YYYY-MM-DD
    category: string;
    attachment?: string;
    observation?: string;
}

export interface ReceivableRecord {
    id: number;
    name: string;
    description: string;
    client: string;
    value: number;
    dueDate: string; // YYYY-MM-DD
    status: 'pending' | 'paid';
    category: string;
    attachment?: string;
    observation?: string;
}

export interface FinancialData {
    fixedCosts: FinancialRecord[];
    variableCosts: FinancialRecord[];
    revenues: RevenueRecord[];
    receivables: ReceivableRecord[];
}

export type RecordType = 'fixedCosts' | 'variableCosts' | 'revenues' | 'receivables';

export interface HistoryLog {
    id: string;
    type: string;
    content: string;
    timestamp: string; // ISO string from Firestore
}

export interface OperationalEvent {
    id: string;
    date: string; // YYYY-MM-DD
    containerId: string;
    status: 'agendado' | 'ativo' | 'rota' | 'atrasado' | 'encerrado';
    driverName: string;
    // Add all other fields from the massive form
    [key: string]: any;
}

export interface CalendarEvent {
    id: number;
    description: string;
    value: number;
    dueDate: string; // YYYY-MM-DD
    status: 'pending' | 'completed';
    justification?: string;
    completionDate?: string;
    reminderMinutes?: number;
}

// New types for Freight Quotation
export interface QuotationData {
    client: string;
    cnpj: string;
    origin: string;
    destination: string;
    distance: string;
    freightValue?: string;
    vehicleModel: VehicleModel;
    fuelPrice: string;
    tollPerKm: string;
    urgency: Urgency;
    hasEscort: boolean;
    escortCost: string;
}

export enum VehicleModel {
    Truck = 'Caminhão',
    PickupTruck = 'Picape',
    Van = 'Van',
}

export enum Urgency {
    Baixa = 'Baixa',
    Media = 'Média',
    Alta = 'Alta',
}

export interface CalculationResult {
    distance: number;
    tollCost: number;
    fuelConsumption: number;
    fuelCost: number;
    driverAndHelperCost: number;
    maintenanceCost: number;
    insuranceCost: number;
    escortCost: number;
    baseFreight: number;
    urgencySurcharge: number;
    totalFreightValue: number;
    costPerKm: number;
}

export interface HistoryItem extends CalculationResult {
    id: string;
    timestamp: string;
    origin: string;
    destination: string;
    vehicleModel: VehicleModel;
    client: string;
    cnpj: string;
    urgency: Urgency;
    fuelPrice: number;
    tollPerKm: number;
    escortCost: number;
}

// Separate interface for the full Freight Analysis tool
export interface FreightAnalysis {
    id: string;
    createdAt: string;
    clientName: string;
    cnpj: string;
    origin: string;
    destination: string;
    serviceType: string;
    totalKm: number;
    totalValue: number;
    pricePerKm: number;
    data: any; // Store the full form data state
}

// Types for Kanban Demand Board
// Allow any string to support dynamic columns, but keep strict types for defaults
export type DemandStatus = 'demandas' | 'analise' | 'execucao' | 'concluido' | string;

export interface Photo {
  id: string;
  src: string; // base64
  name: string;
}

export interface Attachment {
  id: string;
  name: string;
  size: number;
  url?: string; // For freight attachments
}

export interface Demand {
  id: string;
  client: string;
  contact: string;
  service: string;
  setor: string;
  urgencia: 'Baixa' | 'Média' | 'Alta' | 'Crítica';
  prazo: string;
  responsavel: string;
  emailAviso: string;
  celAviso: string;
  photos: Photo[];
  attachments: Attachment[];
  date: string;
  status: DemandStatus;
  dateStart?: string;
  dateEnd?: string;
  timeStart?: string;
  timeEnd?: string;
  vehicle?: string;
}

// Types for Fleet Control
export type VehicleStatus = 'Operacional' | 'Em Manutenção' | 'Inativo';

export interface Vehicle {
  id: string;
  plate: string;
  model: string;
  year: number;
  driver: string;
  status: VehicleStatus;
}

export type MaintenanceStatus = 'Agendada' | 'Concluída';

export interface MaintenanceTask {
  id: string;
  vehicleId: string;
  serviceType: string;
  date: string; // YYYY-MM-DD
  cost: number;
  notes: string;
  status: MaintenanceStatus;
}

// Types for EcoNote
export interface Note {
    id: string;
    content: string;
    color: 'yellow' | 'pink' | 'blue' | 'green';
    timestamp: string; // ISO String
    isLocked: boolean;
}

export interface ChatMessage {
    id: string;
    senderId: string;
    senderName: string;
    text: string;
    timestamp: number;
}

export interface GenericRecord {
    id: string;
    tipo: string;
    titulo: string;
    conteudo: string;
    createdAt: number;
}

// Types for Building Management
export interface BuildingItem {
  id: string;
  description: string;
  location: string;
  createdAt: string; // ISO String
}

export interface ItemMessage {
  id: string;
  itemId: string; // Foreign key to BuildingItem
  message: string;
  createdAt: string; // ISO String
}

export interface ItemAttachment {
  id: string;
  itemId: string; // Foreign key to BuildingItem
  fileName: string;
  fileType: 'foto' | 'video' | 'documento';
  // Storing base64 content directly for simplicity with localStorage
  fileContent: string; 
  mimeType: string;
}

// FIX: Added interface for the new Eco Drive feature.
export interface DriveFile {
  id: string;
  name: string;
  size: number;
  type: string; // MIME type
  uploadedAt: string; // ISO string
  url: string; // Mock URL for demonstration
}

// --- Intelligent Freight Sheet Types ---

export enum StatusOperacional {
  AguardandoAlocacao = 'Aguardando Alocação',
  EmRotaColeta = 'Em Rota / Coletando',
  EmTransito = 'Em Trânsito',
  PendenteEntrega = 'Pendente de Entrega',
  Fechamento = 'Fechamento / Faturamento',
}

export interface Comment {
  id: string;
  user: string;
  text: string;
  date: string;
}

export interface Frete {
  id: string;
  operador: string;
  cliente: string;
  data: string;
  horario: string;
  di_br: string;
  referencia: string;
  container: string;
  free_time: string;
  peso: number;
  terminal: string;
  tipo: string;
  destino: string;
  motorista: string;
  cavalo: string;
  carreta: string;
  cte: string;
  vrFrete: number;
  obs: string;
  status: string; // Changed to string to allow dynamic statuses
  cardColor?: string; // Visual customization
  attachments?: Attachment[];
  comments?: Comment[];
  lastStatusChange?: number;
}

export interface FreightColumn {
    id: string;
    title: string;
    color: string;
}

export interface ClientNote {
  id: string;
  clientName: string;
  text: string;
  date: string;
}

export interface Client {
  id: string;
  name: string;
}

export type FreightSheetLayout = 'tabela' | 'kanban' | 'gantt' | 'pizza' | 'barra-vertical' | 'barra-horizontal' | 'pontos';

// Types for Intelligent Freight Sheet (Deprecated/Alias kept for compatibility if needed)
export interface Freight extends Frete {}

// --- Collaborator Management Types ---
export type CollaboratorStatus = 'Ativo' | 'Férias' | 'Desligado' | 'Afastado';

export interface Collaborator {
    id: string;
    // Personal
    fullName: string;
    cpf: string;
    rg: string;
    birthDate: string;
    gender: string;
    maritalStatus: string;
    // Contact
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    // Contractual
    admissionDate: string;
    position: string; // Cargo
    sector: string;
    salary: number;
    contractType: 'CLT' | 'PJ' | 'Estágio' | 'Temporário';
    status: CollaboratorStatus;
    // Bank Info
    bankName: string;
    agency: string;
    accountNumber: string;
    pixKey: string;
    // Docs
    photoUrl?: string; // Base64
}

// Generic Partner Type for Clients, Suppliers, etc.
export interface BusinessPartner {
    id: string;
    type: 'Cliente' | 'Oficina' | 'Fornecedor' | 'Prestador';
    name: string; // Razão Social / Nome
    document: string; // CNPJ / CPF
    contactName: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    state: string;
    notes?: string;
    status: 'Ativo' | 'Inativo';
}

export const DEMANDA_STATUSES: DemandStatus[] = ['demandas', 'analise', 'execucao', 'concluido'];

export const STATUS_MAP: Record<string, string> = {
  demandas: 'Demandas',
  analise: 'Em Análise',
  execucao: 'Em Execução',
  concluido: 'Concluído',
};

// Map keys to specific colors/icons even if they are dynamic (fallback logic in component)
export const STATUS_ICON_MAP: Record<string, string> = {
    demandas: 'fa-inbox',
    analise: 'fa-search-dollar',
    execucao: 'fa-truck-fast',
    concluido: 'fa-check-circle',
};

export const STATUS_COLOR_MAP: Record<string, string> = {
    demandas: 'border-red-500',
    analise: 'border-yellow-500',
    execucao: 'border-blue-500',
    concluido: 'border-green-500',
};