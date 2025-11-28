import React, { useState, useMemo } from 'react';
import { useAppStore } from '../hooks/useAppStore';
import PlanilhaCustosTransporte from './PlanilhaCustosTransporte';

type ReceiptTab = 'terceiros' | 'servicos' | 'relatorio-custos' | 'planilha-transporte';

const handlePrintForm = (title: string, content: string) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
        alert("Não foi possível abrir a janela de impressão. Por favor, desative o bloqueador de pop-ups.");
        return;
    }
    printWindow.document.write(`
        <html>
            <head>
                <title>${title}</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; font-size: 11pt; color: #333; }
                    .receipt-container { max-width: 700px; margin: auto; border: 1px solid #ccc; padding: 20px; }
                    h2 { text-align: center; margin-bottom: 20px; font-size: 1.5em; }
                    h3 { font-size: 1.1em; border-bottom: 1px solid #eee; padding-bottom: 5px; margin-top: 20px; margin-bottom: 10px; }
                    p { margin: 5px 0; line-height: 1.6; }
                    .header-info { display: flex; justify-content: space-between; margin-bottom: 20px; }
                    .field { font-weight: bold; }
                    .value { border-bottom: 1px dotted #555; padding: 0 5px; }
                    .section-block { margin-bottom: 15px; }
                    .description-box, .declaration-box { border: 1px solid #eee; padding: 10px; min-height: 70px; margin-top: 5px; background: #f9f9f9; }
                    .signatures { display: flex; justify-content: space-around; margin-top: 60px; }
                    .signature-block { text-align: center; }
                    .signature-line { border-top: 1px solid #333; width: 250px; margin: 0 auto; padding-top: 5px; }
                    .legal-base { font-size: 8pt; color: #777; margin-top: 30px; text-align: justify; }
                </style>
            </head>
            <body>
                <main class="receipt-container">
                    ${content}
                </main>
                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(function() { window.close(); }, 150);
                    }
                <\/script>
            </body>
        </html>
    `);
    printWindow.document.close();
};

const RelatorioCustos = () => {
    const { financialData } = useAppStore();

    const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    const formatDate = (dateString: string) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return new Date(date.getTime() + date.getTimezoneOffset() * 60000).toLocaleDateString('pt-BR');
    };

    const { fixedCosts, variableCosts, revenues } = financialData;

    const totalFixedCosts = useMemo(() => fixedCosts.reduce((sum, item) => sum + item.value, 0), [fixedCosts]);
    const totalVariableCosts = useMemo(() => variableCosts.reduce((sum, item) => sum + item.value, 0), [variableCosts]);
    const totalRevenue = useMemo(() => revenues.reduce((sum, item) => sum + item.value, 0), [revenues]);
    const totalCosts = totalFixedCosts + totalVariableCosts;
    const netProfit = totalRevenue - totalCosts;

    const getPrintableHTML = () => {
        return `
            <header class="header-print">
                <div class="logo">EcoLog - Relatório de Custos</div>
            </header>
            <div class="report-info">
                <div><strong>Data do Relatório:</strong> ${new Date().toLocaleDateString('pt-BR')}</div>
                <div><strong>Relatório Gerado por:</strong> EcoLog System</div>
            </div>

            <h2>1. CUSTOS FIXOS</h2>
            <table>
                <thead><tr><th>Descrição</th><th>Categoria</th><th>Data</th><th>Valor (R$)</th></tr></thead>
                <tbody>
                    ${fixedCosts.map(item => `<tr><td>${item.name}</td><td>${item.category}</td><td>${formatDate(item.date)}</td><td>${formatCurrency(item.value)}</td></tr>`).join('')}
                    <tr class="total-row"><td colspan="3">TOTAL CUSTOS FIXOS</td><td>${formatCurrency(totalFixedCosts)}</td></tr>
                </tbody>
            </table>
            
            <h2>2. CUSTOS VARIÁVEIS</h2>
            <table>
                <thead><tr><th>Descrição</th><th>Categoria</th><th>Data</th><th>Valor (R$)</th></tr></thead>
                <tbody>
                    ${variableCosts.map(item => `<tr><td>${item.name}</td><td>${item.category}</td><td>${formatDate(item.date)}</td><td>${formatCurrency(item.value)}</td></tr>`).join('')}
                    <tr class="total-row"><td colspan="3">TOTAL CUSTOS VARIÁVEIS</td><td>${formatCurrency(totalVariableCosts)}</td></tr>
                </tbody>
            </table>

            <h2>3. RESUMO GERENCIAL</h2>
            <div class="summary">
                <div class="summary-card"><h3>Total Custos Fixos</h3><div class="value">${formatCurrency(totalFixedCosts)}</div></div>
                <div class="summary-card"><h3>Total Custos Variáveis</h3><div class="value">${formatCurrency(totalVariableCosts)}</div></div>
                <div class="summary-card"><h3>Custo Total</h3><div class="value">${formatCurrency(totalCosts)}</div></div>
                <div class="summary-card"><h3>Receita Total</h3><div class="value">${formatCurrency(totalRevenue)}</div></div>
                <div class="summary-card ${netProfit >= 0 ? 'profit' : 'loss'}"><h3>Lucro/Prejuízo Líquido</h3><div class="value">${formatCurrency(netProfit)}</div></div>
            </div>
        `;
    };


    const handlePrint = () => {
        const printContent = getPrintableHTML();
        const styles = `
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #fff; color: #333; margin: 20px; }
                .container { max-width: 1000px; margin: 0 auto; }
                .header-print { background: #1a3a8f; color: white; padding: 25px; text-align: center; border-radius: 10px 10px 0 0; }
                .logo { font-size: 28px; font-weight: bold; }
                .report-info { display: flex; justify-content: space-between; background: #eef2f7; padding: 15px 25px; font-size: 14px; border-bottom: 1px solid #dde1e6; }
                h2 { color: #1a3a8f; padding: 20px 0 10px; border-bottom: 2px solid #eef2f7; margin-bottom: 15px; }
                table { width: 100%; border-collapse: collapse; margin: 15px 0 25px; }
                th { background-color: #1a3a8f; color: white; text-align: left; padding: 12px 15px; }
                td { padding: 12px 15px; border-bottom: 1px solid #eef2f7; }
                tr:nth-child(even) { background-color: #f8f9fa; }
                .total-row { font-weight: bold; background-color: #eef7ff !important; border-top: 2px solid #1a3a8f; }
                .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; padding: 20px 0; }
                .summary-card { background: white; border-radius: 8px; padding: 15px; box-shadow: 0 3px 10px rgba(0,0,0,0.08); border-left: 4px solid #1a3a8f; }
                .summary-card h3 { font-size: 14px; color: #666; margin-bottom: 8px; }
                .summary-card .value { font-size: 22px; font-weight: bold; color: #1a3a8f; }
                .profit .value { color: #2ecc71; }
                .loss .value { color: #e74c3c; }
            </style>
        `;
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            alert("Não foi possível abrir a janela de impressão.");
            return;
        }
        printWindow.document.write(`
            <html>
                <head>
                    <title>Relatório de Custos - EcoLog</title>
                    ${styles}
                </head>
                <body>
                    <div class="container">${printContent}</div>
                    <script>
                        window.onload = function() {
                            window.print();
                            setTimeout(function() { window.close(); }, 150);
                        }
                    <\/script>
                </body>
            </html>
        `);
        printWindow.document.close();
    };

    const SummaryCard = ({ title, value, isProfit = false }: { title: string; value: string; isProfit?: boolean }) => {
        const valueColor = isProfit ? (netProfit >= 0 ? 'text-success' : 'text-danger') : 'text-light';
        const borderColor = isProfit ? (netProfit >= 0 ? 'border-success' : 'border-danger') : 'border-primary';
        return (
            <div className={`bg-bg-main rounded-lg p-4 shadow-md border-l-4 ${borderColor} transform hover:-translate-y-1 transition-transform duration-300`}>
                <h3 className="text-sm font-semibold text-gray-text">{title}</h3>
                <p className={`text-3xl font-bold ${valueColor}`}>{value}</p>
            </div>
        );
    };

    return (
        <div className="animate-fade-in-up">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-light"><i className="fas fa-chart-line mr-2"></i> Relatório Gerencial de Custos</h2>
                <button onClick={handlePrint} className="px-4 py-2 bg-secondary text-white font-semibold rounded-md hover:bg-opacity-90 flex items-center gap-2 shadow-md hover:shadow-lg transition-shadow">
                    <i className="fas fa-print"></i> Imprimir Relatório
                </button>
            </div>
            
            <div id="report-content">
                <h2 className="text-lg font-semibold text-light mt-6 mb-3 border-b-2 border-border-color pb-2">1. CUSTOS FIXOS</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-text">
                        <thead className="text-xs text-gray-400 uppercase bg-gray-700">
                            <tr>
                                <th className="px-6 py-3">Descrição</th>
                                <th className="px-6 py-3">Categoria</th>
                                <th className="px-6 py-3">Data</th>
                                <th className="px-6 py-3 text-right">Valor (R$)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {fixedCosts.map(item => (
                                <tr key={item.id} className="bg-bg-card border-b border-border-color">
                                    <td className="px-6 py-4 font-medium text-light">{item.name}</td>
                                    <td className="px-6 py-4">{item.category}</td>
                                    <td className="px-6 py-4">{formatDate(item.date)}</td>
                                    <td className="px-6 py-4 text-right">{formatCurrency(item.value)}</td>
                                </tr>
                            ))}
                            <tr className="bg-bg-main font-bold text-light">
                                <td colSpan={3} className="px-6 py-4 text-right uppercase">Total Custos Fixos</td>
                                <td className="px-6 py-4 text-right">{formatCurrency(totalFixedCosts)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <h2 className="text-lg font-semibold text-light mt-8 mb-3 border-b-2 border-border-color pb-2">2. CUSTOS VARIÁVEIS</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-text">
                        <thead className="text-xs text-gray-400 uppercase bg-gray-700">
                             <tr>
                                <th className="px-6 py-3">Descrição</th>
                                <th className="px-6 py-3">Categoria</th>
                                <th className="px-6 py-3">Data</th>
                                <th className="px-6 py-3 text-right">Valor (R$)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {variableCosts.map(item => (
                                 <tr key={item.id} className="bg-bg-card border-b border-border-color">
                                    <td className="px-6 py-4 font-medium text-light">{item.name}</td>
                                    <td className="px-6 py-4">{item.category}</td>
                                    <td className="px-6 py-4">{formatDate(item.date)}</td>
                                    <td className="px-6 py-4 text-right">{formatCurrency(item.value)}</td>
                                </tr>
                            ))}
                            <tr className="bg-bg-main font-bold text-light">
                                <td colSpan={3} className="px-6 py-4 text-right uppercase">Total Custos Variáveis</td>
                                <td className="px-6 py-4 text-right">{formatCurrency(totalVariableCosts)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <h2 className="text-lg font-semibold text-light mt-8 mb-3 border-b-2 border-border-color pb-2">3. RESUMO GERENCIAL</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                    <SummaryCard title="Total Custos Fixos" value={formatCurrency(totalFixedCosts)} />
                    <SummaryCard title="Total Custos Variáveis" value={formatCurrency(totalVariableCosts)} />
                    <SummaryCard title="Custo Total" value={formatCurrency(totalCosts)} />
                    <SummaryCard title="Receita Total" value={formatCurrency(totalRevenue)} />
                    <SummaryCard title="Lucro/Prejuízo Líquido" value={formatCurrency(netProfit)} isProfit />
                </div>
            </div>
             <style>
            {`
                @keyframes fade-in-up {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-up { animation: fade-in-up 0.5s ease-out forwards; }
                .summary-card { --delay: 0; animation: fade-in-up 0.5s ease-out forwards; animation-delay: var(--delay); opacity: 0; }
            `}
            </style>
        </div>
    );
};

const ReciboTerceiros = () => {
    const [formState, setFormState] = useState({
        reciboNo: '', reciboDate: '',
        prestadorNome: '', prestadorCpfCnpj: '', prestadorEndereco: '', prestadorCidade: '', prestadorContato: '',
        pagadorNome: '', pagadorCpfCnpj: '', pagadorEndereco: '', pagadorCidade: '',
        servicosDesc: '', periodoInicio: '', periodoFim: '',
        valorBruto: '', valorExtenso: '', formaPagamento: 'PIX', formaPagamentoOutro: '', formaPagamentoPix: '', dataPagamento: '',
        local: '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormState(prev => ({...prev, [e.target.name]: e.target.value}));
    };

    const generateAndPrint = (e: React.FormEvent) => {
        e.preventDefault();
        
        const requiredFields: { key: keyof typeof formState; label: string }[] = [
            { key: 'reciboNo', label: 'Nº do Recibo' },
            { key: 'reciboDate', label: 'Data do Recibo' },
            { key: 'prestadorNome', label: 'Nome do Prestador' },
            { key: 'prestadorCpfCnpj', label: 'CPF/CNPJ do Prestador' },
            { key: 'pagadorNome', label: 'Nome do Contratante' },
            { key: 'pagadorCpfCnpj', label: 'CPF/CNPJ do Contratante' },
            { key: 'servicosDesc', label: 'Descrição dos Serviços' },
            { key: 'valorBruto', label: 'Valor Bruto' },
            { key: 'valorExtenso', label: 'Valor por Extenso' },
            { key: 'dataPagamento', label: 'Data do Pagamento' },
            { key: 'local', label: 'Local de emissão' },
        ];

        const missingFields = requiredFields.filter(field => !formState[field.key]?.trim());
        
        if (formState.formaPagamento === 'Outro' && !formState.formaPagamentoOutro.trim()) {
            missingFields.push({ key: 'formaPagamentoOutro', label: 'Especifique a Forma de Pagamento' });
        }
        if (formState.formaPagamento === 'PIX' && !formState.formaPagamentoPix.trim()) {
            missingFields.push({ key: 'formaPagamentoPix', label: 'Especifique a Chave PIX' });
        }

        if (missingFields.length > 0) {
            const missingFieldLabels = missingFields.map(field => field.label).join(', ');
            alert(`Por favor, preencha os seguintes campos obrigatórios: ${missingFieldLabels}.`);
            return;
        }

        const { reciboNo, reciboDate, prestadorNome, prestadorCpfCnpj, prestadorEndereco, prestadorCidade, prestadorContato, pagadorNome, pagadorCpfCnpj, pagadorEndereco, pagadorCidade, servicosDesc, periodoInicio, periodoFim, valorBruto, valorExtenso, formaPagamento, formaPagamentoOutro, formaPagamentoPix, dataPagamento, local } = formState;
        
        let formaPagamentoFinal;
        if (formaPagamento === 'Outro') {
            formaPagamentoFinal = `Outro: ${formaPagamentoOutro}`;
        } else if (formaPagamento === 'PIX') {
            formaPagamentoFinal = `PIX - Chave: ${formaPagamentoPix}`;
        } else {
            formaPagamentoFinal = formaPagamento;
        }

        const content = `
            <h2>RECIBO DE PAGAMENTO DE SERVIÇOS</h2>
            <div class="header-info">
                <p><span class="field">Nº:</span> <span class="value">${reciboNo || '____________'}</span></p>
                <p><span class="field">Data:</span> <span class="value">${reciboDate ? new Date(reciboDate).toLocaleDateString('pt-BR', {timeZone:'UTC'}) : '____/____/______'}</span></p>
            </div>

            <h3>1. IDENTIFICAÇÃO DO PRESTADOR (RECEBEDOR)</h3>
            <p><span class="field">Nome/Razão Social:</span> <span class="value">${prestadorNome}</span></p>
            <p><span class="field">CPF/CNPJ:</span> <span class="value">${prestadorCpfCnpj}</span></p>
            <p><span class="field">Endereço:</span> <span class="value">${prestadorEndereco}</span></p>
            <p><span class="field">Cidade/UF:</span> <span class="value">${prestadorCidade}</span></p>
            <p><span class="field">Telefone/E-mail:</span> <span class="value">${prestadorContato}</span></p>
            
            <h3>2. IDENTIFICAÇÃO DO CONTRATANTE (PAGADOR)</h3>
            <p><span class="field">Nome/Razão Social:</span> <span class="value">${pagadorNome}</span></p>
            <p><span class="field">CPF/CNPJ:</span> <span class="value">${pagadorCpfCnpj}</span></p>
            <p><span class="field">Endereço:</span> <span class="value">${pagadorEndereco}</span></p>
            <p><span class="field">Cidade/UF:</span> <span class="value">${pagadorCidade}</span></p>

            <h3>3. OBJETO E DESCRIÇÃO DOS SERVIÇOS</h3>
            <div class="description-box">${servicosDesc.replace(/\n/g, '<br />') || '&nbsp;'}</div>
            <p><span class="field">Período de execução:</span> ${periodoInicio ? new Date(periodoInicio).toLocaleDateString('pt-BR', {timeZone:'UTC'}) : '____/____/______'} a ${periodoFim ? new Date(periodoFim).toLocaleDateString('pt-BR', {timeZone:'UTC'}) : '____/____/______'}</p>

            <h3>4. VALOR E FORMA DE PAGAMENTO</h3>
            <p><span class="field">Valor total bruto:</span> <span class="value">R$ ${valorBruto} (${valorExtenso})</span></p>
            <p><span class="field">Forma de pagamento:</span> <span class="value">${formaPagamentoFinal}</span></p>
            <p><span class="field">Data do pagamento:</span> <span class="value">${dataPagamento ? new Date(dataPagamento).toLocaleDateString('pt-BR', {timeZone:'UTC'}) : '____/____/______'}</span></p>

            <h3>5. DECLARAÇÕES E RESPONSABILIDADES</h3>
            <div class="declaration-box">
                <p>Declaro ter recebido integralmente o valor acima especificado, dando plena, geral e irrevogável quitação, para nada mais reclamar, seja a que título for, nos termos do art. 320 do Código Civil.</p>
                <p>O prestador declara que executou os serviços de forma autônoma, sem vínculo empregatício, nos termos do art. 3º da CLT, assumindo integral responsabilidade pelos encargos fiscais, previdenciários e tributários decorrentes de sua atividade.</p>
            </div>
            
            <div class="signatures">
                <div class="signature-block">
                    <div class="signature-line">${prestadorNome}</div>
                    <p>Assinatura do Prestador (Recebedor)</p>
                </div>
                <div class="signature-block">
                    <div class="signature-line">${pagadorNome}</div>
                    <p>Assinatura do Contratante (Pagador)</p>
                </div>
            </div>
            <p style="text-align: center; margin-top: 30px;">Local: ${local || '________________'}, ${new Date().toLocaleDateString('pt-BR')}</p>
        `;

        handlePrintForm("Recibo de Terceiros", content);
    };

    return (
        <form onSubmit={generateAndPrint} className="space-y-6">
            <h2 className="text-xl font-bold text-light"><i className="fas fa-user-friends mr-2"></i> Recibo de Pagamento de Terceiros</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input className="form-input" name="reciboNo" placeholder="Nº do Recibo" onChange={handleChange} value={formState.reciboNo} required />
                <input className="form-input" name="reciboDate" type="date" onChange={handleChange} value={formState.reciboDate} required />
            </div>
            {/* Prestador */}
            <fieldset className="border border-border-color p-4 rounded-md">
                <legend className="px-2 font-semibold text-secondary">1. Prestador (Recebedor)</legend>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                    <input className="form-input" name="prestadorNome" placeholder="Nome/Razão Social" onChange={handleChange} value={formState.prestadorNome} required />
                    <input className="form-input" name="prestadorCpfCnpj" placeholder="CPF/CNPJ" onChange={handleChange} value={formState.prestadorCpfCnpj} required />
                    <input className="form-input md:col-span-2" name="prestadorEndereco" placeholder="Endereço" onChange={handleChange} value={formState.prestadorEndereco} />
                    <input className="form-input" name="prestadorCidade" placeholder="Cidade/UF" onChange={handleChange} value={formState.prestadorCidade} />
                    <input className="form-input" name="prestadorContato" placeholder="Telefone/E-mail" onChange={handleChange} value={formState.prestadorContato} />
                </div>
            </fieldset>
            {/* Pagador */}
            <fieldset className="border border-border-color p-4 rounded-md">
                <legend className="px-2 font-semibold text-secondary">2. Contratante (Pagador)</legend>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                    <input className="form-input" name="pagadorNome" placeholder="Nome/Razão Social" onChange={handleChange} value={formState.pagadorNome} required />
                    <input className="form-input" name="pagadorCpfCnpj" placeholder="CPF/CNPJ" onChange={handleChange} value={formState.pagadorCpfCnpj} required />
                    <input className="form-input md:col-span-2" name="pagadorEndereco" placeholder="Endereço" onChange={handleChange} value={formState.pagadorEndereco} />
                    <input className="form-input" name="pagadorCidade" placeholder="Cidade/UF" onChange={handleChange} value={formState.pagadorCidade} />
                </div>
            </fieldset>
            {/* Serviços */}
            <fieldset className="border border-border-color p-4 rounded-md">
                <legend className="px-2 font-semibold text-secondary">3. Descrição dos Serviços</legend>
                <textarea className="form-input w-full mt-2" name="servicosDesc" rows={3} placeholder="Descrição detalhada..." onChange={handleChange} value={formState.servicosDesc} required></textarea>
                <div className="grid grid-cols-2 gap-4 mt-2">
                    <input className="form-input" name="periodoInicio" type="date" onChange={handleChange} value={formState.periodoInicio} title="Início da execução" />
                    <input className="form-input" name="periodoFim" type="date" onChange={handleChange} value={formState.periodoFim} title="Fim da execução" />
                </div>
            </fieldset>
             {/* Pagamento */}
             <fieldset className="border border-border-color p-4 rounded-md">
                <legend className="px-2 font-semibold text-secondary">4. Valor e Pagamento</legend>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                    <input className="form-input" name="valorBruto" type="number" placeholder="Valor total bruto R$" onChange={handleChange} value={formState.valorBruto} required />
                    <input className="form-input md:col-span-2" name="valorExtenso" placeholder="Valor por extenso" onChange={handleChange} value={formState.valorExtenso} required />
                    <select className="form-select" name="formaPagamento" onChange={handleChange} value={formState.formaPagamento}>
                        <option>PIX</option><option>Dinheiro</option><option>Transferência</option><option>Outro</option>
                    </select>
                    {formState.formaPagamento === 'PIX' && <input className="form-input" name="formaPagamentoPix" placeholder="Chave PIX (CNPJ, Celular, etc.)" onChange={handleChange} value={formState.formaPagamentoPix} required />}
                    {formState.formaPagamento === 'Outro' && <input className="form-input" name="formaPagamentoOutro" placeholder="Especifique" onChange={handleChange} value={formState.formaPagamentoOutro} required />}
                    <input className="form-input" name="dataPagamento" type="date" onChange={handleChange} value={formState.dataPagamento} required />
                    <input className="form-input" name="local" placeholder="Local de emissão" onChange={handleChange} value={formState.local} required />
                </div>
            </fieldset>
            <button type="submit" className="w-full px-4 py-3 bg-secondary text-white font-bold rounded-md hover:bg-opacity-90 flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-shadow"><i className="fas fa-print"></i> GERAR E IMPRIMIR RECIBO</button>
        </form>
    );
};

const ReciboServicos = () => {
    // This form is very similar to the other one, so we can reuse the structure.
    // For a real app, this could be a single, more dynamic component.
    const [formState, setFormState] = useState({
        reciboNo: '', reciboDate: '',
        prestadorNome: '', prestadorCpfCnpj: '', prestadorEndereco: '', prestadorCidade: '', prestadorContato: '',
        clienteNome: '', clienteCpfCnpj: '', clienteEndereco: '', clienteCidade: '',
        servicosDesc: '', periodoInicio: '', periodoFim: '',
        valorTotal: '', valorExtenso: '', formaPagamento: 'PIX', formaPagamentoOutro: '', formaPagamentoPix: '', dataPagamento: '',
        local: '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormState(prev => ({...prev, [e.target.name]: e.target.value}));
    };

    const generateAndPrint = (e: React.FormEvent) => {
        e.preventDefault();
        const requiredFields: { key: keyof typeof formState; label: string }[] = [
            { key: 'reciboNo', label: 'Nº do Recibo' },
            { key: 'reciboDate', label: 'Data do Recibo' },
            { key: 'prestadorNome', label: 'Nome do Prestador' },
            { key: 'prestadorCpfCnpj', label: 'CPF/CNPJ do Prestador' },
            { key: 'clienteNome', label: 'Nome do Cliente' },
            { key: 'clienteCpfCnpj', label: 'CPF/CNPJ do Cliente' },
            { key: 'servicosDesc', label: 'Descrição do Serviço' },
            { key: 'valorTotal', label: 'Valor Total' },
            { key: 'valorExtenso', label: 'Valor por Extenso' },
            { key: 'dataPagamento', label: 'Data do Pagamento' },
            { key: 'local', label: 'Local de emissão' },
        ];

        const missingFields = requiredFields.filter(field => !formState[field.key]?.trim());
        
        if (formState.formaPagamento === 'Outro' && !formState.formaPagamentoOutro.trim()) {
            missingFields.push({ key: 'formaPagamentoOutro', label: 'Especifique a Forma de Pagamento' });
        }
        if (formState.formaPagamento === 'PIX' && !formState.formaPagamentoPix.trim()) {
            missingFields.push({ key: 'formaPagamentoPix', label: 'Especifique a Chave PIX' });
        }


        if (missingFields.length > 0) {
            const missingFieldLabels = missingFields.map(field => field.label).join(', ');
            alert(`Por favor, preencha os seguintes campos obrigatórios: ${missingFieldLabels}.`);
            return;
        }

        const { reciboNo, reciboDate, prestadorNome, prestadorCpfCnpj, prestadorEndereco, prestadorCidade, prestadorContato, clienteNome, clienteCpfCnpj, clienteEndereco, clienteCidade, servicosDesc, periodoInicio, periodoFim, valorTotal, valorExtenso, formaPagamento, formaPagamentoOutro, formaPagamentoPix, dataPagamento, local } = formState;
        
        let formaPagamentoFinal;
        if (formaPagamento === 'Outro') {
            formaPagamentoFinal = `Outro: ${formaPagamentoOutro}`;
        } else if (formaPagamento === 'PIX') {
            formaPagamentoFinal = `PIX - Chave: ${formaPagamentoPix}`;
        } else {
            formaPagamentoFinal = formaPagamento;
        }
        
        const content = `
            <h2>RECIBO DE PRESTAÇÃO DE SERVIÇOS</h2>
            <div class="header-info">
                <p><span class="field">Nº:</span> <span class="value">${reciboNo || '____________'}</span></p>
                <p><span class="field">Data:</span> <span class="value">${reciboDate ? new Date(reciboDate).toLocaleDateString('pt-BR', {timeZone:'UTC'}) : '____/____/______'}</span></p>
            </div>

            <h3>1. IDENTIFICAÇÃO DO PRESTADOR</h3>
            <p><span class="field">Nome/Razão Social:</span> <span class="value">${prestadorNome}</span></p>
            <p><span class="field">CPF/CNPJ:</span> <span class="value">${prestadorCpfCnpj}</span></p>
            <p><span class="field">Endereço:</span> <span class="value">${prestadorEndereco}</span></p>
            <p><span class="field">Cidade/UF:</span> <span class="value">${prestadorCidade}</span></p>
            <p><span class="field">Telefone/E-mail:</span> <span class="value">${prestadorContato}</span></p>
            
            <h3>2. IDENTIFICAÇÃO DO CLIENTE</h3>
            <p><span class="field">Nome/Razão Social:</span> <span class="value">${clienteNome}</span></p>
            <p><span class="field">CPF/CNPJ:</span> <span class="value">${clienteCpfCnpj}</span></p>
            <p><span class="field">Endereço:</span> <span class="value">${clienteEndereco}</span></p>
            <p><span class="field">Cidade/UF:</span> <span class="value">${clienteCidade}</span></p>

            <h3>3. DESCRIÇÃO DO SERVIÇO PRESTADO</h3>
            <div class="description-box">${servicosDesc.replace(/\n/g, '<br />') || '&nbsp;'}</div>
             <p><span class="field">Período de execução:</span> ${periodoInicio ? new Date(periodoInicio).toLocaleDateString('pt-BR', {timeZone:'UTC'}) : '____/____/______'} a ${periodoFim ? new Date(periodoFim).toLocaleDateString('pt-BR', {timeZone:'UTC'}) : '____/____/______'}</p>

            <h3>4. VALOR E PAGAMENTO</h3>
            <p><span class="field">Valor total recebido:</span> <span class="value">R$ ${valorTotal} (${valorExtenso})</span></p>
            <p><span class="field">Forma de pagamento:</span> <span class="value">${formaPagamentoFinal}</span></p>
            <p><span class="field">Data do pagamento:</span> <span class="value">${dataPagamento ? new Date(dataPagamento).toLocaleDateString('pt-BR', {timeZone:'UTC'}) : '____/____/______'}</span></p>

            <h3>5. DECLARAÇÃO E QUITAÇÃO</h3>
            <div class="declaration-box">
                <p>Declaro, para os devidos fins, que recebi do(a) cliente acima identificado(a) a quantia descrita neste recibo, referente aos serviços prestados. Dou plena, geral e irrevogável quitação pelo valor recebido, nada mais havendo a reclamar, nos termos do artigo 320 do Código Civil Brasileiro.</p>
                <p>Este recibo é emitido sem vínculo empregatício, de acordo com o artigo 593 e seguintes do Código Civil, caracterizando prestação de serviço autônoma.</p>
            </div>
            
            <div class="signatures">
                <div class="signature-block">
                    <div class="signature-line">${prestadorNome}</div>
                    <p>Assinatura do Prestador de Serviço</p>
                </div>
            </div>
             <p style="text-align: center; margin-top: 30px;">Local: ${local || '________________'}, ${new Date().toLocaleDateString('pt-BR')}</p>
        `;
        handlePrintForm("Recibo de Prestação de Serviços", content);
    };
    
     return (
        <form onSubmit={generateAndPrint} className="space-y-6">
            <h2 className="text-xl font-bold text-light"><i className="fas fa-file-invoice mr-2"></i> Recibo de Prestação de Serviços</h2>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input className="form-input" name="reciboNo" placeholder="Nº do Recibo" onChange={handleChange} value={formState.reciboNo} required />
                <input className="form-input" name="reciboDate" type="date" onChange={handleChange} value={formState.reciboDate} required />
            </div>
            {/* Prestador */}
            <fieldset className="border border-border-color p-4 rounded-md">
                <legend className="px-2 font-semibold text-secondary">1. Prestador</legend>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                    <input className="form-input" name="prestadorNome" placeholder="Nome/Razão Social" onChange={handleChange} value={formState.prestadorNome} required />
                    <input className="form-input" name="prestadorCpfCnpj" placeholder="CPF/CNPJ" onChange={handleChange} value={formState.prestadorCpfCnpj} required />
                    <input className="form-input md:col-span-2" name="prestadorEndereco" placeholder="Endereço" onChange={handleChange} value={formState.prestadorEndereco} />
                    <input className="form-input" name="prestadorCidade" placeholder="Cidade/UF" onChange={handleChange} value={formState.prestadorCidade} />
                    <input className="form-input" name="prestadorContato" placeholder="Telefone/E-mail" onChange={handleChange} value={formState.prestadorContato} />
                </div>
            </fieldset>
            {/* Cliente */}
            <fieldset className="border border-border-color p-4 rounded-md">
                <legend className="px-2 font-semibold text-secondary">2. Cliente</legend>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                    <input className="form-input" name="clienteNome" placeholder="Nome/Razão Social" onChange={handleChange} value={formState.clienteNome} required />
                    <input className="form-input" name="clienteCpfCnpj" placeholder="CPF/CNPJ" onChange={handleChange} value={formState.clienteCpfCnpj} required />
                    <input className="form-input md:col-span-2" name="clienteEndereco" placeholder="Endereço" onChange={handleChange} value={formState.clienteEndereco} />
                    <input className="form-input" name="clienteCidade" placeholder="Cidade/UF" onChange={handleChange} value={formState.clienteCidade} />
                </div>
            </fieldset>
            {/* Serviços */}
            <fieldset className="border border-border-color p-4 rounded-md">
                <legend className="px-2 font-semibold text-secondary">3. Descrição do Serviço</legend>
                <textarea className="form-input w-full mt-2" name="servicosDesc" rows={3} placeholder="Descrição detalhada..." onChange={handleChange} value={formState.servicosDesc} required></textarea>
                <div className="grid grid-cols-2 gap-4 mt-2">
                    <input className="form-input" name="periodoInicio" type="date" onChange={handleChange} value={formState.periodoInicio} title="Início da execução" />
                    <input className="form-input" name="periodoFim" type="date" onChange={handleChange} value={formState.periodoFim} title="Fim da execução" />
                </div>
            </fieldset>
             {/* Pagamento */}
             <fieldset className="border border-border-color p-4 rounded-md">
                <legend className="px-2 font-semibold text-secondary">4. Valor e Pagamento</legend>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                    <input className="form-input" name="valorTotal" type="number" placeholder="Valor total recebido R$" onChange={handleChange} value={formState.valorTotal} required />
                    <input className="form-input md:col-span-2" name="valorExtenso" placeholder="Valor por extenso" onChange={handleChange} value={formState.valorExtenso} required />
                    <select className="form-select" name="formaPagamento" onChange={handleChange} value={formState.formaPagamento}>
                        <option>PIX</option><option>Dinheiro</option><option>Transferência</option><option>Outro</option>
                    </select>
                    {formState.formaPagamento === 'PIX' && <input className="form-input" name="formaPagamentoPix" placeholder="Chave PIX (CNPJ, Celular, etc.)" onChange={handleChange} value={formState.formaPagamentoPix} required />}
                    {formState.formaPagamento === 'Outro' && <input className="form-input" name="formaPagamentoOutro" placeholder="Especifique" onChange={handleChange} value={formState.formaPagamentoOutro} required />}
                    <input className="form-input" name="dataPagamento" type="date" onChange={handleChange} value={formState.dataPagamento} required />
                    <input className="form-input" name="local" placeholder="Local de emissão" onChange={handleChange} value={formState.local} required />
                </div>
            </fieldset>
            <button type="submit" className="w-full px-4 py-3 bg-secondary text-white font-bold rounded-md hover:bg-opacity-90 flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-shadow"><i className="fas fa-print"></i> GERAR E IMPRIMIR RECIBO</button>
        </form>
    );
};


const Receipts: React.FC = () => {
    const [activeTab, setActiveTab] = useState<ReceiptTab>('terceiros');
    const { logAction } = useAppStore();

    const TabButton: React.FC<{ tabId: ReceiptTab; text: string; icon: string; }> = ({ tabId, text, icon }) => (
        <button
            onClick={() => {
                setActiveTab(tabId);
                logAction(`Receipts sub-tab opened: ${text}`);
            }}
            className={`flex-1 flex items-center justify-center gap-2 p-4 text-sm font-semibold transition-colors duration-200 min-w-[180px]
                ${activeTab === tabId ? 'bg-primary text-white' : 'bg-gray-700/50 text-gray-300 hover:bg-gray-700'}`}
        >
            <i className={`fas ${icon}`}></i> {text}
        </button>
    );

    return (
        <div className="bg-bg-card rounded-lg p-5 shadow-lg">
            <div className="flex flex-wrap border-b border-border-color mb-4 rounded-lg overflow-hidden">
                <TabButton tabId="terceiros" text="Recibo de Terceiros" icon="fa-user-friends" />
                <TabButton tabId="servicos" text="Recibo de Prestação de Serviços" icon="fa-file-invoice" />
                <TabButton tabId="relatorio-custos" text="Relatório de Custos" icon="fa-chart-line" />
                <TabButton tabId="planilha-transporte" text="Planilha de Transporte" icon="fa-calculator" />
            </div>
            
            <div className="mt-4">
                {activeTab === 'terceiros' && <ReciboTerceiros />}
                {activeTab === 'servicos' && <ReciboServicos />}
                {activeTab === 'relatorio-custos' && <RelatorioCustos />}
                {activeTab === 'planilha-transporte' && <PlanilhaCustosTransporte />}
            </div>
        </div>
    );
};

// Add reusable form styles for the reimbursement form
const formStyles = `
.form-input, .form-select {
    padding: 0.75rem;
    border: 1px solid #374151;
    border-radius: 0.375rem;
    font-size: 1rem;
    background-color: #111827;
    color: #f9fafb;
}
.form-input:focus, .form-select:focus {
    outline: none;
    border-color: #3498db;
    box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
}
.form-input:invalid, .form-select:invalid {
    border-color: #e74c3c;
}
.form-input:invalid:not(:placeholder-shown) {
    background-color: rgba(231, 76, 60, 0.1);
}
`;
const styleSheet = document.createElement("style");
styleSheet.innerText = formStyles;
document.head.appendChild(styleSheet);

export default Receipts;