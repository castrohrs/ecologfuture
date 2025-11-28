import React, { useMemo } from 'react';
import { useAppStore } from '../hooks/useAppStore';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

const KpiCard: React.FC<{ title: string; value: string; icon: string; color: string; subValue?: string }> = ({ title, value, icon, color, subValue }) => (
    <div className={`bg-bg-main rounded-lg p-5 shadow-lg border-l-4 ${color} flex items-center justify-between`}>
        <div>
            <p className="text-sm font-medium text-gray-text">{title}</p>
            <p className="text-2xl font-bold text-light mt-1">{value}</p>
            {subValue && <p className="text-xs text-gray-500 mt-1">{subValue}</p>}
        </div>
        <div className={`text-3xl opacity-20 ${color.replace('border-', 'text-')}`}>
            <i className={`fas ${icon}`}></i>
        </div>
    </div>
);

const AdvncContabil: React.FC = () => {
    const { financialData, companySettings } = useAppStore();

    const accountingData = useMemo(() => {
        const totalRevenue = financialData.revenues.reduce((sum, r) => sum + r.value, 0);
        const totalExpenses = [...financialData.fixedCosts, ...financialData.variableCosts].reduce((sum, c) => sum + c.value, 0);
        
        // Simplified Tax Calculation based on regime
        let taxRate = companySettings.defaultTaxRate / 100; 
        if (companySettings.taxRegime === 'Lucro Presumido') taxRate = 0.1133; // Approx
        if (companySettings.taxRegime === 'Lucro Real') taxRate = 0.24; // Approx effective rate

        const estimatedTaxes = totalRevenue * taxRate;
        const grossProfit = totalRevenue - totalExpenses;
        const netProfit = grossProfit - estimatedTaxes;
        
        const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

        return { totalRevenue, totalExpenses, estimatedTaxes, grossProfit, netProfit, profitMargin };
    }, [financialData, companySettings]);

    const dreData = {
        labels: ['Receita Bruta', '(-) Deduções/Impostos', '(=) Receita Líquida', '(-) Custos/Despesas', '(=) Resultado Líquido'],
        datasets: [
            {
                label: 'Valores (R$)',
                data: [
                    accountingData.totalRevenue, 
                    accountingData.estimatedTaxes, 
                    accountingData.totalRevenue - accountingData.estimatedTaxes, 
                    accountingData.totalExpenses, 
                    accountingData.netProfit
                ],
                backgroundColor: [
                    '#22c55e', // Green
                    '#ef4444', // Red
                    '#3b82f6', // Blue
                    '#f59e0b', // Orange
                    accountingData.netProfit >= 0 ? '#10b981' : '#dc2626' // Green or Red
                ],
            },
        ],
    };

    return (
        <div className="space-y-6 pb-10">
            <div className="flex flex-col md:flex-row justify-between items-center bg-bg-card p-6 rounded-lg shadow-lg">
                <div>
                    <h2 className="text-2xl font-bold text-light flex items-center gap-3">
                        <i className="fas fa-book-open text-primary"></i> ADVNC | Painel Contábil
                    </h2>
                    <p className="text-gray-text text-sm mt-1">Visão consolidada para contabilidade e gestão fiscal.</p>
                </div>
                <div className="text-right mt-4 md:mt-0 bg-bg-main p-3 rounded-lg border border-border-color">
                    <p className="text-xs text-gray-text font-semibold">REGIME TRIBUTÁRIO</p>
                    <p className="text-light font-bold text-lg">{companySettings.taxRegime}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KpiCard 
                    title="Receita Bruta (Periodo)" 
                    value={formatCurrency(accountingData.totalRevenue)} 
                    icon="fa-coins" 
                    color="border-green-500" 
                />
                <KpiCard 
                    title="Impostos Estimados" 
                    value={formatCurrency(accountingData.estimatedTaxes)} 
                    subValue={`Base aprox: ${(companySettings.defaultTaxRate || 0)}%`}
                    icon="fa-file-invoice-dollar" 
                    color="border-red-500" 
                />
                <KpiCard 
                    title="Custos & Despesas" 
                    value={formatCurrency(accountingData.totalExpenses)} 
                    icon="fa-chart-pie" 
                    color="border-orange-500" 
                />
                <KpiCard 
                    title="Resultado Líquido" 
                    value={formatCurrency(accountingData.netProfit)} 
                    subValue={`Margem: ${accountingData.profitMargin.toFixed(1)}%`}
                    icon="fa-balance-scale" 
                    color={accountingData.netProfit >= 0 ? "border-blue-500" : "border-red-600"} 
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-bg-card p-6 rounded-lg shadow-lg">
                    <h3 className="text-lg font-bold text-light mb-4 border-b border-border-color pb-2">DRE Gerencial (Simulado)</h3>
                    <div className="h-80">
                        <Bar 
                            data={dreData} 
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                indexAxis: 'y',
                                plugins: { legend: { display: false } },
                                scales: { x: { grid: { color: '#334155' }, ticks: { color: '#94a3b8' } }, y: { grid: { display: false }, ticks: { color: '#f1f5f9' } } }
                            }} 
                        />
                    </div>
                </div>

                <div className="bg-bg-card p-6 rounded-lg shadow-lg">
                    <h3 className="text-lg font-bold text-light mb-4 border-b border-border-color pb-2">Obrigações Acessórias</h3>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-bg-main rounded border-l-4 border-green-500">
                            <span className="text-light font-medium">DAS (Simples Nacional)</span>
                            <span className="text-xs bg-green-900 text-green-200 px-2 py-1 rounded">Em Dia</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-bg-main rounded border-l-4 border-yellow-500">
                            <span className="text-light font-medium">DCTFWeb</span>
                            <span className="text-xs bg-yellow-900 text-yellow-200 px-2 py-1 rounded">Pendente</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-bg-main rounded border-l-4 border-green-500">
                            <span className="text-light font-medium">EFD Reinf</span>
                            <span className="text-xs bg-green-900 text-green-200 px-2 py-1 rounded">Enviado</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-bg-main rounded border-l-4 border-red-500">
                            <span className="text-light font-medium">FGTS Digital</span>
                            <span className="text-xs bg-red-900 text-red-200 px-2 py-1 rounded">Atrasado</span>
                        </div>
                    </div>
                    <div className="mt-6 text-center">
                        <button className="text-sm text-primary hover:underline">Ver Calendário Fiscal Completo</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdvncContabil;