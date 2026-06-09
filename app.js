class FechamentoApp {
    constructor() {
        this.data = {
            mesAno: 'abril 2026',
            categorias: {
                'boleto imobiliária': {
                    enabled: true,
                    items: [
                        { label: 'aluguel', value: 1069.00 },
                        { label: 'vaga de garagem', value: 200.00 },
                        { label: 'iptu', value: 196.48 },
                        { label: 'seguro incêndio', value: 4.90 },
                        { label: 'seguro fiança', value: 133.38 },
                        { label: 'condomínio', value: 692.00 },
                    ]
                },
                'pagos à parte': {
                    enabled: true,
                    items: [
                        { label: 'energia', value: 316.32 },
                        { label: 'vivo fibra', value: 119.99 },
                        { label: 'limpeza', value: 360.00 },
                    ]
                }
            }
        };

        this.loadData();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.render();
    }

    setupEventListeners() {
        document.getElementById('mes-ano').addEventListener('input', (e) => {
            this.data.mesAno = e.target.value;
            this.saveData();
            this.updatePreview();
        });

        document.getElementById('btn-add-global-category').addEventListener('click', () => {
            this.addCategory();
        });

        document.getElementById('btn-export-pdf').addEventListener('click', () => {
            window.print();
        });

        document.getElementById('btn-export-html').addEventListener('click', () => {
            this.exportHTML();
        });
    }

    render() {
        this.renderForm();
        this.updatePreview();
    }

    renderForm() {
        const formContainer = document.getElementById('form-container');
        formContainer.innerHTML = '';

        Object.entries(this.data.categorias).forEach(([categoryName, categoryData]) => {
            const categoryDiv = document.createElement('div');
            categoryDiv.className = 'input-group';

            const headerDiv = document.createElement('div');
            headerDiv.style.display = 'flex';
            headerDiv.style.justifyContent = 'space-between';
            headerDiv.style.alignItems = 'center';
            headerDiv.style.marginBottom = '10px';

            const labelDiv = document.createElement('div');
            labelDiv.style.display = 'flex';
            labelDiv.style.alignItems = 'center';
            labelDiv.style.gap = '10px';

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = categoryData.enabled;
            checkbox.onchange = () => {
                categoryData.enabled = checkbox.checked;
                this.saveData();
                this.updatePreview();
            };
            checkbox.style.width = '18px';
            checkbox.style.height = '18px';
            checkbox.style.cursor = 'pointer';

            const h3 = document.createElement('h3');
            h3.textContent = categoryName;
            h3.style.margin = '0';

            labelDiv.appendChild(checkbox);
            labelDiv.appendChild(h3);

            const btnAddItem = document.createElement('button');
            btnAddItem.className = 'btn-add-item';
            btnAddItem.textContent = '+ Despesa';
            btnAddItem.onclick = () => this.addItem(categoryName);

            headerDiv.appendChild(labelDiv);
            headerDiv.appendChild(btnAddItem);
            categoryDiv.appendChild(headerDiv);

            const itemsDiv = document.createElement('div');
            itemsDiv.id = `items-${categoryName}`;
            itemsDiv.style.marginLeft = '28px';

            categoryData.items.forEach((item, idx) => {
                itemsDiv.appendChild(this.createItemElement(categoryName, idx, item));
            });

            categoryDiv.appendChild(itemsDiv);

            const btnRemoveCategory = document.createElement('button');
            btnRemoveCategory.className = 'btn-remove';
            btnRemoveCategory.textContent = '✕ Remover categoria';
            btnRemoveCategory.style.width = '100%';
            btnRemoveCategory.style.marginTop = '10px';
            btnRemoveCategory.onclick = () => this.removeCategory(categoryName);

            categoryDiv.appendChild(btnRemoveCategory);

            formContainer.appendChild(categoryDiv);
        });
    }

    createItemElement(categoryName, idx, item) {
        const div = document.createElement('div');
        div.className = 'input-row';

        const formGroup = document.createElement('div');
        formGroup.className = 'form-group';

        const label = document.createElement('label');
        label.textContent = item.label;

        const input = document.createElement('input');
        input.type = 'number';
        input.value = item.value.toFixed(2);
        input.step = '0.01';
        input.onchange = () => {
            this.data.categorias[categoryName][idx].value = parseFloat(input.value) || 0;
            this.saveData();
            this.updatePreview();
        };

        formGroup.appendChild(label);
        formGroup.appendChild(input);

        const btnRemove = document.createElement('button');
        btnRemove.className = 'btn-remove';
        btnRemove.textContent = '×';
        btnRemove.onclick = () => this.removeItem(categoryName, idx);

        div.appendChild(formGroup);
        div.appendChild(btnRemove);

        return div;
    }

    addItem(categoryName) {
        if (!this.data.categorias[categoryName]) return;
        
        const newLabel = prompt('Nome da despesa:');
        if (!newLabel) return;

        this.data.categorias[categoryName].items.push({
            label: newLabel.toLowerCase(),
            value: 0
        });

        this.saveData();
        this.renderForm();
    }

    removeItem(categoryName, idx) {
        this.data.categorias[categoryName].items.splice(idx, 1);
        this.saveData();
        this.renderForm();
    }

    addCategory() {
        const categoryName = prompt('Nome da categoria:');
        if (!categoryName) return;

        const lowerName = categoryName.toLowerCase();
        if (this.data.categorias[lowerName]) {
            alert('Categoria já existe');
            return;
        }

        this.data.categorias[lowerName] = {
            enabled: true,
            items: []
        };
        this.saveData();
        this.renderForm();
    }

    removeCategory(categoryName) {
        if (confirm(`Remover categoria "${categoryName}"?`)) {
            delete this.data.categorias[categoryName];
            this.saveData();
            this.renderForm();
        }
    }

    updatePreview() {
        document.getElementById('out-mes').textContent = this.data.mesAno;

        let totalGeral = 0;

        // Calcula total apenas das categorias ativadas
        Object.entries(this.data.categorias).forEach(([categoryName, categoryData]) => {
            if (categoryData.enabled) {
                const sum = categoryData.items.reduce((acc, item) => acc + item.value, 0);
                totalGeral += sum;
            }
        });

        const metade = totalGeral / 2;

        document.getElementById('out-total').textContent = this.formatCurrency(totalGeral);
        document.getElementById('out-parte').textContent = this.formatCurrency(metade);

        const tablesContainer = document.getElementById('tables-container');
        tablesContainer.innerHTML = '';

        Object.entries(this.data.categorias).forEach(([categoryName, categoryData]) => {
            const categorySum = categoryData.items.reduce((acc, item) => acc + item.value, 0);
            const categoryMetade = categorySum / 2;
            
            // Header - nome da categoria
            const headerName = document.createElement('div');
            headerName.className = 'group-header';
            headerName.textContent = categoryName;
            if (!categoryData.enabled) {
                headerName.style.opacity = '0.4';
            }
            tablesContainer.appendChild(headerName);

            // Subtotal - valores
            const headerValues = document.createElement('div');
            headerValues.className = 'group-subtotal';
            headerValues.innerHTML = `R$ ${this.formatCurrency(categorySum)} <span class="subtotal-divider">•</span> sua parte: R$ ${this.formatCurrency(categoryMetade)}`;
            if (!categoryData.enabled) {
                headerValues.style.opacity = '0.4';
            }
            tablesContainer.appendChild(headerValues);

            // Aviso de não contabilizado
            if (!categoryData.enabled) {
                const warning = document.createElement('div');
                warning.className = 'group-disabled-text';
                warning.textContent = 'não contabilizado';
                tablesContainer.appendChild(warning);
            }

            const table = document.createElement('table');
            if (!categoryData.enabled) {
                table.style.opacity = '0.4';
            }

            categoryData.items.forEach(item => {
                if (item.value > 0 || item.label === 'iptu') {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>${item.label}</td>
                        <td class="td-value"><span class="td-currency">R$</span> ${this.formatCurrency(item.value)}</td>
                    `;
                    table.appendChild(tr);
                }
            });
            tablesContainer.appendChild(table);
        });

        this.updateSaveStatus();
    }

    updateSaveStatus() {
        const indicator = document.getElementById('status-indicator');
        indicator.textContent = 'Salvo';
        indicator.classList.add('saved');

        setTimeout(() => {
            indicator.textContent = 'Pronto';
            indicator.classList.remove('saved');
        }, 2000);
    }

    formatCurrency(val) {
        return val.toLocaleString('pt-BR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    saveData() {
        localStorage.setItem('fechamento-data', JSON.stringify(this.data));
        this.updateSaveStatus();
    }

    loadData() {
        const saved = localStorage.getItem('fechamento-data');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                // Migrante dados antigos (array) para novo formato (objeto com enabled)
                Object.entries(parsed.categorias).forEach(([key, value]) => {
                    if (Array.isArray(value)) {
                        parsed.categorias[key] = {
                            enabled: true,
                            items: value
                        };
                    }
                });
                this.data = parsed;
            } catch (e) {
                console.error('Erro ao carregar dados', e);
            }
        }
        document.getElementById('mes-ano').value = this.data.mesAno;
    }

    exportHTML() {
        // Calcula totais
        let totalGeral = 0;
        Object.entries(this.data.categorias).forEach(([categoryName, categoryData]) => {
            if (categoryData.enabled) {
                const sum = categoryData.items.reduce((acc, item) => acc + item.value, 0);
                totalGeral += sum;
            }
        });
        const metade = totalGeral / 2;

        // Monta conteúdo das tabelas
        let tablesHTML = '';
        Object.entries(this.data.categorias).forEach(([categoryName, categoryData]) => {
            const categorySum = categoryData.items.reduce((acc, item) => acc + item.value, 0);
            const categoryMetade = categorySum / 2;
            const isDisabled = !categoryData.enabled;
            const opacity = isDisabled ? 'opacity: 0.4;' : '';

            tablesHTML += `<div class="group-header" style="${opacity}">${categoryName}</div>`;
            tablesHTML += `<div class="group-subtotal" style="${opacity}">R$ ${this.formatCurrency(categorySum)} <span class="subtotal-divider">•</span> sua parte: R$ ${this.formatCurrency(categoryMetade)}</div>`;
            
            if (isDisabled) {
                tablesHTML += `<div class="group-disabled-text">não contabilizado</div>`;
            }

            tablesHTML += `<table style="${opacity}">`;
            categoryData.items.forEach(item => {
                if (item.value > 0 || item.label === 'iptu') {
                    tablesHTML += `<tr>
                        <td>${item.label}</td>
                        <td class="td-value"><span class="td-currency">R$</span> ${this.formatCurrency(item.value)}</td>
                    </tr>`;
                }
            });
            tablesHTML += '</table>';
        });

        // HTML completo com CSS inline
        const htmlContent = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Fechamento - ${this.data.mesAno}</title>
    <style>
        :root {
            --wp-bg: #000000;
            --wp-fg: #ffffff;
            --wp-accent: #1ba1e2;
            --wp-secondary: #aaaaaa;
        }

        * {
            box-sizing: border-box;
        }

        body {
            margin: 0;
            font-family: 'Segoe UI', -apple-system, sans-serif;
            background-color: var(--wp-bg);
            color: var(--wp-fg);
            padding: 20px;
        }

        .pdf-preview {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }

        h1 {
            font-weight: 300;
            font-size: 28pt;
            margin-top: 0;
            margin-bottom: 0;
            letter-spacing: -0.5pt;
        }

        h2 {
            font-weight: 300;
            font-size: 14pt;
            color: var(--wp-secondary);
            margin-top: 5px;
            margin-bottom: 20px;
        }

        .highlight-tile {
            background-color: var(--wp-accent);
            padding: 20px;
            margin-bottom: 20px;
        }

        .highlight-tile .label {
            font-size: 12pt;
            font-weight: 400;
            text-transform: lowercase;
            margin-bottom: 8px;
            opacity: 0.9;
        }

        .highlight-tile .value {
            font-size: 28pt;
            font-weight: 600;
            letter-spacing: -1pt;
        }

        .currency-symbol {
            font-size: 14pt;
            font-weight: 300;
        }

        .total-geral {
            font-size: 10pt;
            margin-top: 8px;
            opacity: 0.85;
        }

        .group-header {
            font-size: 10pt;
            color: var(--wp-accent);
            text-transform: uppercase;
            letter-spacing: 1.5pt;
            margin-top: 20px;
            margin-bottom: 8px;
            font-weight: 600;
        }

        .group-subtotal {
            font-size: 10pt;
            color: var(--wp-accent);
            margin-bottom: 6px;
            font-weight: 400;
        }

        .subtotal-divider {
            margin: 0 6px;
            opacity: 0.5;
        }

        .group-disabled-text {
            font-size: 9pt;
            color: var(--wp-secondary);
            font-style: italic;
            margin-bottom: 10px;
            opacity: 0.6;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 11pt;
            margin-bottom: 15px;
        }

        td {
            padding: 6px 0;
            border-bottom: 1px solid #222;
            font-weight: 300;
        }

        .td-value {
            text-align: right;
            font-weight: 600;
        }

        .td-currency {
            font-size: 9pt;
            opacity: 0.6;
            margin-right: 3px;
        }

        @media (max-width: 600px) {
            body {
                padding: 15px;
            }

            .pdf-preview {
                padding: 15px;
            }

            h1 {
                font-size: 24pt;
            }

            .highlight-tile {
                padding: 15px;
            }

            .highlight-tile .value {
                font-size: 24pt;
            }
        }
    </style>
</head>
<body>
    <div class="pdf-preview">
        <h1>fechamento</h1>
        <h2>${this.data.mesAno}</h2>

        <div class="highlight-tile">
            <div class="label">sua parte</div>
            <div class="value"><span class="currency-symbol">R$</span> ${this.formatCurrency(metade)}</div>
            <div class="total-geral">total do mês: R$ ${this.formatCurrency(totalGeral)}</div>
        </div>

        ${tablesHTML}
    </div>
</body>
</html>`;

        // Faz download do arquivo
        const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `fechamento-${this.data.mesAno.replace(/\s+/g, '-')}.html`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new FechamentoApp();
});
