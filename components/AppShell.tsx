import React, { useState, useEffect, useMemo } from 'react';
import { useAppStore, SIDEBAR_MENU_STRUCTURE } from '../hooks/useAppStore';
import { useAuth } from '../hooks/useAuth';
import { TabId } from '../types';
import ChatWidget from './ChatWidget';
import NotificationPanel from './NotificationPanel';
import { useLanguage } from '../hooks/useLanguage';
import LayoutSettingsModal from './LayoutSettingsModal';
// FIX: Changed to a named import because SettingsModal is not a default export.
import { SettingsModal } from './SettingsModal';
import MusicPlayer from './MusicPlayer';

interface SidebarProps {
    onReturnToLanding: () => void;
    onSettingsClick: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onReturnToLanding, onSettingsClick }) => {
    const { activeTab, setActiveTab, isSidebarPinned, setIsSidebarPinned } = useAppStore();
    const { t } = useLanguage();
    
    // State to track expanded sections. Using a Record to allow multiple open sections (Multi-expand).
    const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

    // Auto-expand the section containing the active tab
    useEffect(() => {
        const currentSection = SIDEBAR_MENU_STRUCTURE.find(section => 
            section.items.some(item => item.id === activeTab)
        );
        if (currentSection) {
             setExpandedSections(prev => ({
                ...prev,
                [currentSection.id]: true
            }));
        }
    }, [activeTab]);

    const toggleSection = (sectionId: string) => {
        setExpandedSections(prev => ({
            ...prev,
            [sectionId]: !prev[sectionId] // Toggle the clicked section without closing others
        }));
    };

    const handleItemClick = (item: { id: string, textKey: string }) => {
        setActiveTab(item.id as TabId);
    };
    
    return (
        <nav className={`fixed top-0 left-0 h-full bg-bg-card border-r border-border-color z-40 transition-all duration-300 flex flex-col ${isSidebarPinned ? 'w-72' : 'w-[60px] hover:w-72 group'}`}>
            <div className="flex-shrink-0 flex items-center p-4 h-16 text-light border-l-4 border-transparent">
                <span className="text-xl w-[28px] text-center"><i className="fas fa-cog"></i></span>
                <span className={`ml-5 font-bold text-md transition-opacity duration-200 delay-100 whitespace-nowrap ${isSidebarPinned ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                    {t('appName')}
                </span>
            </div>
            
            <div className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar">
                <ul className="space-y-1 py-2">
                    {SIDEBAR_MENU_STRUCTURE.map(section => {
                        const isExpanded = !!expandedSections[section.id];
                        const hasActiveItem = section.items.some(item => item.id === activeTab);

                        return (
                            <li key={section.id}>
                                <button
                                    onClick={() => toggleSection(section.id)}
                                    className={`flex items-center justify-between w-full p-3 text-left transition-colors duration-200 
                                        ${hasActiveItem ? 'text-secondary' : 'text-gray-text'} 
                                        ${isExpanded ? 'bg-bg-main/50' : 'hover:bg-border-color hover:text-light'}
                                    `}
                                >
                                    <div className="flex items-center overflow-hidden">
                                        <span className={`text-xl w-[28px] text-center transition-colors ${hasActiveItem ? 'text-secondary' : ''}`}>
                                            <i className={`fas ${section.icon}`}></i>
                                        </span>
                                        <span className={`ml-5 font-semibold transition-opacity duration-200 delay-100 whitespace-nowrap ${isSidebarPinned ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                                            {t(section.titleKey)}
                                        </span>
                                    </div>
                                    <i className={`fas fa-chevron-down text-xs transition-transform duration-300 transform 
                                        ${isExpanded ? 'rotate-180' : ''} 
                                        ${isSidebarPinned ? 'opacity-100 mr-2' : 'opacity-0 group-hover:opacity-100 group-hover:mr-2'}
                                    `}></i>
                                </button>
                                <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                                    <ul className={`pt-1 pb-2 space-y-1 bg-black/10 ${isSidebarPinned ? 'pl-4' : 'pl-2 group-hover:pl-4'}`}>
                                        {section.items.map(item => {
                                            const isActive = activeTab === item.id;
                                            return (
                                                <li key={item.id}>
                                                    <a
                                                        href="#"
                                                        onClick={(e) => { e.preventDefault(); handleItemClick(item); }}
                                                        className={`flex items-center p-2.5 mx-2 rounded-md transition-all duration-200 text-sm
                                                            ${isActive
                                                                ? 'bg-secondary/10 text-secondary font-semibold border-l-2 border-secondary pl-3'
                                                                : 'text-gray-400 hover:bg-border-color hover:text-light border-l-2 border-transparent pl-3'
                                                            }`}
                                                    >
                                                        <i className={`fas ${item.icon} w-5 text-center text-xs opacity-80`}></i>
                                                        <span className={`ml-3 transition-opacity duration-200 delay-100 whitespace-nowrap ${isSidebarPinned ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                                                            {t(item.textKey)}
                                                        </span>
                                                    </a>
                                                </li>
                                            )
                                        })}
                                    </ul>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>

            <div className="flex-shrink-0 mt-auto border-t border-border-color pt-2">
                <a
                    href="#"
                    onClick={(e) => { e.preventDefault(); onSettingsClick(); }}
                    title={t('settings')}
                    className="flex items-center p-4 w-full text-gray-text hover:bg-border-color hover:text-light transition-colors duration-200"
                >
                    <span className="text-xl w-[28px] text-center"><i className="fas fa-cogs"></i></span>
                    <span className={`ml-5 text-sm transition-opacity duration-200 delay-100 whitespace-nowrap ${isSidebarPinned ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>{t('settings')}</span>
                </a>
                <a
                    href="#"
                    onClick={(e) => { e.preventDefault(); setIsSidebarPinned(!isSidebarPinned); }}
                    title={isSidebarPinned ? t('unpinSidebar') : t('pinSidebar')}
                    className="flex items-center p-4 w-full text-gray-text hover:bg-border-color hover:text-light transition-colors duration-200"
                >
                    <span className={`text-xl w-[28px] text-center transition-transform duration-300 ${isSidebarPinned ? 'rotate-90 text-secondary' : ''}`}>
                        <i className="fas fa-thumbtack"></i>
                    </span>
                    <span className={`ml-5 text-sm transition-opacity duration-200 delay-100 whitespace-nowrap ${isSidebarPinned ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                        {isSidebarPinned ? t('unpinSidebar') : t('pinSidebar')}
                    </span>
                </a>
            </div>
        </nav>
    );
};


const Header: React.FC = () => {
    const [currentDate, setCurrentDate] = useState('');
    const { logAction, headerBehavior, setIsMusicPlayerOpen } = useAppStore();
    const { currentUser, logout } = useAuth();
    const { t, language, setLanguage } = useLanguage();
    const [langDropdownOpen, setLangDropdownOpen] = useState(false);
    const [isLayoutModalOpen, setIsLayoutModalOpen] = useState(false);

    const languages = {
        pt: { name: 'Português', flag: '🇧🇷' },
        en: { name: 'English', flag: '🇺🇸' },
        es: { name: 'Español', flag: '🇪🇸' },
        zh: { name: '中文', flag: '🇨🇳' },
        ja: { name: '日本語', flag: '🇯🇵' },
    };

    useEffect(() => {
        setCurrentDate(new Date().toLocaleDateString('pt-BR', { dateStyle: 'medium' }));
    }, []);

    const resetData = () => {
        if (window.confirm('Tem certeza que deseja redefinir todos os dados? Esta ação não pode ser desfeita.')) {
            localStorage.clear();
            logAction("DADOS DO SISTEMA RESETADOS.");
            window.location.reload();
        }
    }
    
    const userInitials = currentUser?.name.split(' ').map(n => n[0]).join('').toUpperCase() || '..';

    return (
        <>
        <header className={`bg-bg-card p-5 rounded-lg mb-5 shadow-lg border-l-4 border-secondary transition-all duration-300 ${headerBehavior === 'sticky' ? 'sticky top-5 z-30' : ''}`}>
            <div className="flex flex-wrap justify-between items-center gap-x-6 gap-y-4">
                {/* Left side: App name */}
                <div className="flex items-center gap-3">
                     <div className="text-3xl text-secondary">🚢</div>
                     <h1 className="text-2xl font-bold text-light">{t('appName')}</h1>
                </div>

                {/* Right side: All controls grouped */}
                <div className="flex items-center flex-wrap justify-end gap-x-4 gap-y-2">
                    <div className="text-lg font-semibold text-light">{currentDate}</div>
                    
                    <button aria-label="Abrir Player de Música" className="px-3 py-2 text-sm bg-border-color text-light rounded-md hover:opacity-90 flex items-center gap-2 shadow-md hover:shadow-lg transition-shadow" onClick={() => setIsMusicPlayerOpen(true)}>
                        <i className="fas fa-music"></i>
                    </button>

                    <button aria-label="Abrir configurações de layout e tema" className="px-3 py-2 text-sm bg-border-color text-light rounded-md hover:opacity-90 flex items-center gap-2 shadow-md hover:shadow-lg transition-shadow" onClick={() => setIsLayoutModalOpen(true)}>
                        <i className="fas fa-palette"></i> Layout
                    </button>
                    <button aria-label="Gerar PDF da página atual" className="px-3 py-2 text-sm bg-border-color text-light rounded-md hover:opacity-90 flex items-center gap-2 shadow-md hover:shadow-lg transition-shadow" onClick={() => { logAction('Generate PDF clicked'); window.print(); }}>
                        <i className="fas fa-file-pdf"></i> {t('generatePDF')}
                    </button>
                     <button aria-label="Resetar todos os dados da aplicação. Ação irreversível." className="px-3 py-2 text-sm bg-danger/80 text-light rounded-md hover:bg-danger flex items-center gap-2 shadow-md hover:shadow-lg transition-shadow" onClick={resetData}>
                        <i className="fas fa-sync-alt"></i> {t('resetData')}
                    </button>
                    
                    <div className="relative">
                        <button onClick={() => setLangDropdownOpen(!langDropdownOpen)} className="w-10 h-10 rounded-full bg-border-color flex items-center justify-center text-xl">
                            {languages[language].flag}
                        </button>
                        {langDropdownOpen && (
                            <div className="absolute right-0 mt-2 w-40 bg-bg-card border border-border-color rounded-md shadow-lg z-50">
                                {Object.entries(languages).map(([key, value]) => (
                                    <button
                                        key={key}
                                        onClick={() => { setLanguage(key as any); setLangDropdownOpen(false); }}
                                        className="w-full text-left px-4 py-2 text-sm text-light hover:bg-border-color flex items-center gap-2"
                                    >
                                        <span className="text-lg">{value.flag}</span> {value.name}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-white font-bold text-sm">{userInitials}</div>
                    <div>
                        <div className="font-semibold text-light">{currentUser?.name}</div>
                        <div className="text-xs text-gray-text">{currentUser?.role}</div>
                    </div>
                     <button onClick={logout} className="ml-2 px-3 py-1.5 text-xs bg-danger text-white rounded-md hover:opacity-90 flex items-center gap-1.5 shadow-md hover:shadow-lg transition-shadow" title={t('logout')}>
                        <i className="fas fa-sign-out-alt"></i>
                    </button>
                </div>
            </div>
        </header>
        <LayoutSettingsModal isOpen={isLayoutModalOpen} onClose={() => setIsLayoutModalOpen(false)} />
        </>
    );
};

interface AppShellProps {
    children: React.ReactNode;
    onReturnToLanding: () => void;
}

const AppShell: React.FC<AppShellProps> = ({ children, onReturnToLanding }) => {
    const { activeTab, setActiveTab, isSidebarPinned, addNotification, isMusicPlayerOpen } = useAppStore();
    const { currentUser } = useAuth();
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

    useEffect(() => {
        const handleStorageChange = (event: StorageEvent) => {
            if (event.key === 'ecolog-lastLogin' && event.newValue) {
                try {
                    const { user, timestamp } = JSON.parse(event.newValue);
                    if (Date.now() - timestamp < 2000 && user !== currentUser?.name) {
                        addNotification({ message: `${user} acabou de entrar no sistema.`, type: 'info' });
                    }
                } catch (e) {
                    console.error("Could not parse login notification", e);
                }
            }
            if (event.key === 'ecolog-userAction' && event.newValue) {
                try {
                   const { type, user, actor, timestamp } = JSON.parse(event.newValue);
                   if (Date.now() - timestamp < 2000 && actor !== currentUser?.name) {
                        addNotification({ message: `Admin ${actor} ${type} o usuário ${user}.`, type: 'info' });
                   }
               } catch (e) {
                   console.error("Could not parse user action notification", e);
               }
           }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, [addNotification, currentUser]);

    return (
        <>
            <Sidebar onReturnToLanding={onReturnToLanding} onSettingsClick={() => setIsSettingsModalOpen(true)} />
            <div className={`flex-1 transition-all duration-300 ${isSidebarPinned ? 'ml-72' : 'ml-[60px]'}`}>
                <main className="container mx-auto p-5">
                    <Header />
                    {children}
                    <footer className="text-center text-gray-text text-xs py-8 mt-8 border-t border-border-color">
                        <p>By_JorgeNasser</p>
                        <p>Brainwave #ols34</p>
                        <p>Tecnologia.</p>
                    </footer>
                </main>
            </div>
            {isMusicPlayerOpen && <MusicPlayer />}
            <ChatWidget />
            <NotificationPanel />
            <SettingsModal isOpen={isSettingsModalOpen} onClose={() => setIsSettingsModalOpen(false)} />
        </>
    );
};


export default AppShell;