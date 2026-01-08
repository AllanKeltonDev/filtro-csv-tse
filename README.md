# 🗳️ Filtro CSV - Dados TSE

Aplicação web para filtrar e exportar arquivos CSV do Tribunal Superior Eleitoral (TSE) para análise no Power BI.

![Interface da aplicação](docs/screenshot.png)

## 📋 Sobre o Projeto

Esta ferramenta foi desenvolvida para facilitar o trabalho com os grandes arquivos CSV disponibilizados pelo TSE no [Portal de Dados Abertos](https://dadosabertos.tse.jus.br/). Com ela, você pode:

- **Carregar arquivos CSV grandes** (testado com arquivos de até 500MB)
- **Selecionar apenas as colunas necessárias** para sua análise
- **Aplicar múltiplos filtros** com diferentes operadores
- **Exportar o resultado** em um CSV otimizado para o Power BI

### Funcionalidades

| Recurso                            | Descrição                                                       |
| ---------------------------------- | --------------------------------------------------------------- |
| 🔄 Detecção automática de encoding | Suporta UTF-8 e Latin-1 (ISO-8859-1), comum nos arquivos do TSE |
| 📊 Processamento em chunks         | Processa arquivos grandes sem estourar a memória                |
| 🎯 Filtros flexíveis               | Igual, diferente, contém, começa com, termina com, maior, menor |
| 💡 Sugestão de valores             | Sugere valores quando a coluna tem poucas opções únicas         |
| 👁️ Preview dos dados               | Visualize os dados antes de processar                           |
| 📈 Estatísticas                    | Veja quantas linhas foram filtradas                             |

---

## 🚀 Como Usar

### Pré-requisitos

- [Node.js](https://nodejs.org/) versão 18 ou superior
- npm (vem junto com o Node.js)
- Git (para clonar o repositório)

### Instalação

1. **Clone o repositório**

```bash
git clone https://github.com/seu-usuario/filtro-csv-tse.git
cd filtro-csv-tse
```

2. **Instale as dependências**

```bash
npm install
```

3. **Inicie o servidor de desenvolvimento**

```bash
npm run dev
```

4. **Acesse no navegador**

Abra [http://localhost:5173](http://localhost:5173)

---

## 📖 Guia de Uso Passo a Passo

### 1. Upload do Arquivo

- Arraste seu arquivo CSV para a área indicada, ou clique para selecionar
- A aplicação detecta automaticamente o encoding (UTF-8 ou Latin-1)
- Aguarde o carregamento das colunas e preview

### 2. Configuração

#### Seleção de Colunas

- Por padrão, todas as colunas vêm selecionadas
- Desmarque as colunas que você não precisa para reduzir o tamanho do arquivo final
- Use os botões "Selecionar todas" ou "Limpar seleção" para agilizar

#### Aplicação de Filtros

Clique em "+ Adicionar filtro" para criar condições. Cada filtro tem três partes:

| Campo    | Descrição                          |
| -------- | ---------------------------------- |
| Coluna   | A coluna que será verificada       |
| Operador | Como comparar (veja tabela abaixo) |
| Valor    | O valor para comparação            |

**Operadores disponíveis:**

| Operador      | Descrição            | Exemplo                           |
| ------------- | -------------------- | --------------------------------- |
| `=`           | Igual a              | SG_UF = "SP"                      |
| `≠`           | Diferente de         | DS_CARGO ≠ "VEREADOR"             |
| `contém`      | Texto contém         | NM_CANDIDATO contém "SILVA"       |
| `começa com`  | Texto inicia com     | NM_URNA_CANDIDATO começa com "DR" |
| `termina com` | Texto termina com    | NM_CANDIDATO termina com "JUNIOR" |
| `>`           | Maior que (numérico) | QT_VOTOS > 1000                   |
| `<`           | Menor que (numérico) | NR_IDADE_DATA_POSSE < 30          |
| `>=`          | Maior ou igual       | QT_VOTOS >= 500                   |
| `<=`          | Menor ou igual       | NR_IDADE_DATA_POSSE <= 25         |

> **Nota:** Todos os filtros são aplicados com lógica AND (todas as condições devem ser satisfeitas).

### 3. Processamento

- Clique em "Processar arquivo"
- Acompanhe o progresso pela barra de carregamento
- Ao finalizar, você verá as estatísticas e um preview dos dados filtrados

### 4. Exportação

- Clique em "Exportar CSV para Power BI"
- O arquivo será baixado com o sufixo `_filtrado.csv`
- O CSV usa separador `;` (ponto e vírgula) e encoding UTF-8 com BOM, compatível com Excel e Power BI

---

## 🔧 Importando no Power BI

1. Abra o Power BI Desktop
2. Clique em **Obter Dados** > **Texto/CSV**
3. Selecione o arquivo exportado
4. Na janela de preview:
   - Origem do arquivo: **UTF-8**
   - Delimitador: **Ponto e vírgula**
5. Clique em **Carregar**

---

## 🏗️ Build para Produção

Para gerar uma versão otimizada para deploy:

```bash
npm run build
```

Os arquivos serão gerados na pasta `dist/`. Você pode hospedá-los em qualquer servidor web estático.

### Deploy no GitHub Pages

1. Instale o gh-pages:

```bash
npm install -D gh-pages
```

2. Adicione ao `package.json`:

```json
{
  "scripts": {
    "deploy": "npm run build && gh-pages -d dist"
  }
}
```

3. Execute:

```bash
npm run deploy
```

---

## 📁 Estrutura do Projeto

```
filtro-csv-tse/
├── index.html          # HTML principal
├── package.json        # Dependências e scripts
├── vite.config.js      # Configuração do Vite
├── src/
│   ├── main.jsx        # Ponto de entrada React
│   ├── App.jsx         # Componente principal
│   ├── App.css         # Estilos do componente
│   └── index.css       # Estilos globais
├── .gitignore          # Arquivos ignorados pelo Git
├── LICENSE             # Licença MIT
└── README.md           # Este arquivo
```

---

## 🛠️ Tecnologias Utilizadas

| Tecnologia                              | Versão | Uso                  |
| --------------------------------------- | ------ | -------------------- |
| [React](https://react.dev/)             | 18.x   | Interface de usuário |
| [Vite](https://vitejs.dev/)             | 5.x    | Build e dev server   |
| [PapaParse](https://www.papaparse.com/) | 5.x    | Parsing de CSV       |

---

## 📊 Dados do TSE

Os arquivos CSV do TSE estão disponíveis em:

- **Portal de Dados Abertos:** https://dadosabertos.tse.jus.br/
- **Repositório de Dados Eleitorais:** https://www.tse.jus.br/eleicoes/estatisticas/repositorio-de-dados-eleitorais-1

### Arquivos Comuns

| Arquivo                     | Descrição                               | Tamanho Típico |
| --------------------------- | --------------------------------------- | -------------- |
| `votacao_candidato_munzona` | Votação por candidato, município e zona | ~500MB         |
| `votacao_secao`             | Votação por seção eleitoral             | ~1GB           |
| `consulta_cand`             | Dados dos candidatos                    | ~100MB         |
| `bem_candidato`             | Bens declarados pelos candidatos        | ~200MB         |
| `receitas_candidatos`       | Receitas de campanha                    | ~150MB         |
| `despesas_candidatos`       | Despesas de campanha                    | ~200MB         |

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Para contribuir:

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

---

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

## 🐛 Problemas Conhecidos

- **Arquivos muito grandes (>1GB):** O navegador pode ficar lento. Para arquivos maiores, considere usar Python com Polars.
- **Colunas com muitos valores únicos:** A sugestão de valores só aparece para colunas com até 50 valores únicos.

---

## 📞 Suporte

Se encontrar algum problema ou tiver sugestões, abra uma [issue](https://github.com/seu-usuario/filtro-csv-tse/issues) no GitHub.
