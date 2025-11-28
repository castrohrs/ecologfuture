
import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { User, Sector, Role } from '../types';

const UserManagement: React.FC = () => {
    const { users, addUser, updateUser, deleteUser, currentUser } = useAuth();
    const { t, language, setLanguage } = useLanguage();

    const isAdmin = currentUser?.role === 'Admin';
    const sectors: Sector[] = ['OpsMind', 'FlowCapital', 'NeuroTech', 'IdeaForge'];
    const roles: Role[] = ['Admin', 'User'];

    const handleCreateUser = () => {
        const name = prompt("Nome do novo usuário:");
        if (!name) return;
        const matricula = prompt("Matrícula:");
        if (!matricula) return;
        const phone = prompt("Celular (com +55 e DDD):");
        if (!phone) return;
        const roleInput = prompt(`Nível de Acesso (${roles.join(' ou ')}):`, "User");
        const role = roles.find(r => r.toLowerCase() === roleInput?.toLowerCase());
        if (!role) {
            alert("Nível de acesso inválido.");
            return;
        }
        const sectorInput = prompt(`Setor (${sectors.join(', ')}):`, "OpsMind");
        const sector = sectors.find(s => s.toLowerCase() === sectorInput?.toLowerCase());
        if (!sector) {
            alert("Setor inválido.");
            return;
        }
        const initialPassword = prompt("Senha inicial:", "123");
        if (!initialPassword) return;

        addUser({ name, matricula, phone, role, sector, password: initialPassword });
        alert("Usuário criado com sucesso!");
    };

    const handleEditUser = (user: User) => {
        const name = prompt("Novo nome:", user.name) ?? user.name;
        const matricula = prompt("Nova matrícula:", user.matricula) ?? user.matricula;
        const phone = prompt("Novo celular:", user.phone) ?? user.phone;
        
        const roleInput = prompt(`Novo Nível de Acesso (${roles.join(' ou ')}):`, user.role);
        const role = roles.find(r => r.toLowerCase() === roleInput?.toLowerCase()) ?? user.role;
        
        const sectorInput = prompt(`Novo Setor (${sectors.join(', ')}):`, user.sector);
        const sector = sectors.find(s => s.toLowerCase() === sectorInput?.toLowerCase()) ?? user.sector;
        
        if (window.confirm("Deseja alterar a senha?")) {
            const newPassword = prompt("Nova senha:");
            if (newPassword) {
                updateUser({ ...user, name, matricula, phone, role, sector, password: newPassword });
                alert("Usuário atualizado com sucesso (com nova senha)!");
                return;
            }
        }
        
        updateUser({ ...user, name, matricula, phone, role, sector });
        alert("Usuário atualizado com sucesso!");
    };

    const handleDeleteUser = (userId: string) => {
        if (currentUser?.id === userId) {
            alert("Você não pode excluir a si mesmo.");
            return;
        }
        if (window.confirm("Tem certeza que deseja excluir este usuário?")) {
            deleteUser(userId);
        }
    };


    const getRoleBadge = (role: string) => {
        const colors = {
            'Admin': 'bg-secondary/20 text-secondary',
            'User': 'bg-gray-500/20 text-gray-text',
        };
        const colorClass = colors[role as keyof typeof colors] || colors['User'];
        return <span className={`px-2 py-1 rounded-full text-xs font-semibold ${colorClass}`}>{role}</span>;
    };

    const languages = {
        pt: 'Português',
        en: 'English',
        es: 'Español',
        zh: '中文',
        ja: '日本語',
    };

    return (
        <div className="bg-bg-card rounded-lg p-5 shadow-lg">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                <h3 className="text-lg font-semibold text-light flex items-center gap-2">
                    <i className="fas fa-users-cog"></i> {t('userManagement')}
                </h3>
                <div className="flex items-center gap-4 w-full sm:w-auto">
                     <div className="flex items-center gap-2">
                        <label htmlFor="language-select" className="text-sm text-gray-text">Idioma:</label>
                        <select
                            id="language-select"
                            value={language}
                            onChange={(e) => setLanguage(e.target.value as any)}
                            className="bg-bg-main border border-border-color rounded-md px-2 py-1 text-sm text-light focus:outline-none focus:ring-1 focus:ring-secondary"
                        >
                            {Object.entries(languages).map(([key, value]) => (
                                <option key={key} value={key}>{value}</option>
                            ))}
                        </select>
                    </div>
                    {isAdmin && (
                        <button onClick={handleCreateUser} className="px-4 py-2 bg-primary text-white text-sm font-semibold rounded-md hover:bg-opacity-90 flex items-center gap-2">
                           <i className="fas fa-user-plus"></i> Adicionar
                        </button>
                    )}
                </div>
            </div>
            <div className="overflow-x-auto max-h-[60vh]">
                <table className="w-full text-sm text-left text-gray-text">
                    <thead className="text-xs text-gray-400 uppercase bg-gray-700 sticky top-0">
                        <tr>
                            <th scope="col" className="px-6 py-3">{t('fullName')}</th>
                            <th scope="col" className="px-6 py-3">{t('matricula')}</th>
                            <th scope="col" className="px-6 py-3">{t('celular')}</th>
                            <th scope="col" className="px-6 py-3">{t('accountType')}</th>
                            <th scope="col" className="px-6 py-3">Setor</th>
                            {isAdmin && <th scope="col" className="px-6 py-3">Ações</th>}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border-color">
                        {users.map(user => (
                            <tr key={user.id} className="hover:bg-border-color transition-colors">
                                <td className="px-6 py-4 font-medium text-light">{user.name}</td>
                                <td className="px-6 py-4">{user.matricula}</td>
                                <td className="px-6 py-4">{user.phone}</td>
                                <td className="px-6 py-4">{getRoleBadge(user.role)}</td>
                                <td className="px-6 py-4">{user.sector}</td>
                                {isAdmin && (
                                    <td className="px-6 py-4 space-x-4">
                                        <button onClick={() => handleEditUser(user)} className="text-blue-400 hover:text-blue-300 transition-colors" title="Editar">
                                            <i className="fas fa-pencil-alt"></i>
                                        </button>
                                        <button onClick={() => handleDeleteUser(user.id)} className="text-red-500 hover:text-red-400 transition-colors" title="Remover">
                                            <i className="fas fa-trash"></i>
                                        </button>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default UserManagement;
