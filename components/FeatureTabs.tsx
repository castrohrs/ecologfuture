








import React from 'react';
import { useAppStore } from '../hooks/useAppStore';
import Dashboard from './Dashboard';
import Transactions from './Transactions';
import Receipts from './Receipts';
// Import components directly from Operational which now exports them
import { OperationalCalendar, OperationalCostRadar, AccountDelayReport, InterestPaidReport, ReimbursementForm } from './Operational';
import OperationalReport from './OperationalReport';
import History from './History';
import FreightQuotation from './FreightQuotation';
import DemandDashboard from './DemandDashboard';
import BriefingFeedback from './BriefingFeedback';
import FleetControl from './FleetControl';
import UserManagement from './UserManagement';
import EcoIAPage from './EcoIAPage';
import EcoNote from './EcoNote';
import CteReader from './CteReader';
import ContainerReceipt from './ContainerReceipt';
import PortChecklist from './PortChecklist';
import EcoAgenda from './EcoAgenda';
import FinancialEntries from './FinancialEntries';
import GestaoPredial from './GestaoPredial';
import EcoDrive from './EcoDrive';
import DadosGeraisPg from './DadosGeraisPg';
import FaturamentoReceita from './FaturamentoReceita';
import CustosFixos from './CustosFixos';
import CustosVariaveis from './CustosVariaveis';
import AdvncContabil from './AdvncContabil';
import FreightSheet from './FreightSheet';
import CollaboratorRegistration from './CollaboratorRegistration';
import OcrReader from './OcrReader'; 
import GeneralRegistration from './GeneralRegistration';
import RegistrationControl from './RegistrationControl'; // NEW IMPORT
import EmbeddedSite from './EmbeddedSite'; // NEW IMPORT

const FeatureTabs: React.FC = () => {
    const { 
        activeTab, 
        freightSheetData, 
        addFreightSheetItem, 
        updateFreightSheetItem, 
        deleteFreightSheetItem,
        clientNotes,
        addClientNote,
    } = useAppStore();

    const tabBaseClass = 'w-full transition-opacity duration-300 ease-in-out h-full';
    const activeClass = 'opacity-100 flex flex-col';
    const inactiveClass = 'opacity-0 pointer-events-none absolute top-0 left-0';

    const getTabClassName = (tabId: string) => {
        return `${tabBaseClass} ${activeTab === tabId ? activeClass : inactiveClass}`;
    }

    return (
        <div className="relative min-h-[70vh] flex flex-col flex-1">
            <div className={getTabClassName('dashboard')}><Dashboard /></div>
            {/* Operational Calendar Moved to Principal Group */}
            <div className={getTabClassName('operational-calendar')}><OperationalCalendar /></div>
            
            {/* EcoFin Tabs */}
            <div className={getTabClassName('transactions')}><Transactions /></div>
            <div className={getTabClassName('receipts')}><Receipts /></div>
            <div className={getTabClassName('financial-entries')}><FinancialEntries /></div>
            <div className={getTabClassName('faturamento-receita')}><FaturamentoReceita /></div>
            <div className={getTabClassName('custos-fixos')}><CustosFixos /></div>
            <div className={getTabClassName('custos-variaveis')}><CustosVariaveis /></div>
            <div className={getTabClassName('advnc-contabil')}><AdvncContabil /></div>
            
            {/* Financial Reports Moved from Operational */}
            <div className={getTabClassName('operational-report')}><OperationalReport /></div>
            <div className={getTabClassName('cost-radar')}><OperationalCostRadar /></div>
            <div className={getTabClassName('account-delays')}><AccountDelayReport /></div>
            <div className={getTabClassName('interest-reports')}><InterestPaidReport /></div>
            <div className={getTabClassName('reimbursement')}><ReimbursementForm /></div>

            {/* EcoOpe Tabs */}
            <div className={getTabClassName('freight-quotation')}><FreightQuotation /></div>
            <div className={getTabClassName('freight-sheet')}>
                <FreightSheet 
                    fretes={freightSheetData}
                    onAddFrete={addFreightSheetItem}
                    onUpdateFrete={updateFreightSheetItem}
                    onDeleteFrete={deleteFreightSheetItem}
                    clientNotes={clientNotes}
                    onAddClientNote={addClientNote}
                    onOpenDetailModal={(frete) => { /* Handled internally by FreightSheet but passed for compatibility */ }}
                />
            </div>
            <div className={getTabClassName('briefing')}><DemandDashboard /></div>
            <div className={getTabClassName('briefing-feedback')}><BriefingFeedback /></div>
            <div className={getTabClassName('fleet-control')}><FleetControl /></div>
            <div className={getTabClassName('port-checklist')}><PortChecklist /></div>
            <div className={getTabClassName('cte-reader')}><CteReader /></div>
            <div className={getTabClassName('container-receipt')}><ContainerReceipt /></div>
            <div className={getTabClassName('gestao-predial')}><GestaoPredial /></div>
            
            {/* Centralized Registration Control */}
            <div className={getTabClassName('registration-control')}><RegistrationControl /></div>

            {/* Legacy/Specific Operational Registrations (kept for direct access if needed, or removed if fully replaced) */}
            {/* Keeping them for now as they share components */}
            <div className={getTabClassName('cadastro-motorista')}><CollaboratorRegistration /></div>
            <div className={getTabClassName('cadastro-veiculos')}><FleetControl /></div>
            <div className={getTabClassName('cadastro-cliente')}><GeneralRegistration type="Cliente" /></div>
            <div className={getTabClassName('cadastro-oficinas')}><GeneralRegistration type="Oficina" /></div>
            <div className={getTabClassName('cadastro-fornecedores')}><GeneralRegistration type="Fornecedor" /></div>
            <div className={getTabClassName('cadastro-prestadores')}><GeneralRegistration type="Prestador" /></div>

            {/* Eco.Sites Tabs */}
            <div className={getTabClassName('site-imperio')}>
                <EmbeddedSite url="https://imperiodoslubrificantes.bsoft.app/?message_collection_id=msg_collection_69290aa9884cb3.96565022" title="Império dos Lubrificantes" />
            </div>
            <div className={getTabClassName('site-multiterminais')}>
                <EmbeddedSite url="https://www.multiterminais.com.br/cliente/" title="MultiTerminais" />
            </div>

            {/* Other Tabs */}
            <div className={getTabClassName('history')}><History /></div>
            <div className={getTabClassName('user-management')}><UserManagement /></div>
            <div className={getTabClassName('collaborator-registration')}><CollaboratorRegistration /></div>
            <div className={getTabClassName('eco-ia')}><EcoIAPage /></div>
            <div className={getTabClassName('eco-note')}><EcoNote /></div>
            <div className={getTabClassName('eco-agenda')}><EcoAgenda /></div>
            <div className={getTabClassName('eco-drive')}><EcoDrive /></div>
            <div className={getTabClassName('dados-gerais-pg')}><DadosGeraisPg /></div>
            <div className={getTabClassName('ocr-reader')}><OcrReader /></div>
            <div className={getTabClassName('conexao')}>
                <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4 animate-fade-in">
                    <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mb-4">
                        <i className="fas fa-satellite-dish text-4xl text-primary animate-pulse"></i>
                    </div>
                    <h2 className="text-3xl font-bold text-light">Conexão Neural Estabelecida</h2>
                    <p className="text-gray-text max-w-md">
                        O módulo de inteligência artificial está conectado e processando dados do sistema em tempo real.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default FeatureTabs;