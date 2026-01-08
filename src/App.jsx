import React, { useState, useCallback } from "react";
import Papa from "papaparse";
import "./App.css";

function App() {
  const [arquivo, setArquivo] = useState(null);
  const [colunas, setColunas] = useState([]);
  const [colunasSelecionadas, setColunasSelecionadas] = useState([]);
  const [filtros, setFiltros] = useState([]);
  const [preview, setPreview] = useState([]);
  const [totalLinhas, setTotalLinhas] = useState(0);
  const [linhasFiltradas, setLinhasFiltradas] = useState(0);
  const [processando, setProcessando] = useState(false);
  const [progresso, setProgresso] = useState(0);
  const [etapa, setEtapa] = useState("upload");
  const [dadosFiltrados, setDadosFiltrados] = useState([]);
  const [valoresUnicos, setValoresUnicos] = useState({});

  const detectarEncoding = async (file) => {
    const buffer = await file.slice(0, 1024).arrayBuffer();
    const bytes = new Uint8Array(buffer);

    if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
      return "UTF-8";
    }

    let latinScore = 0;
    for (let i = 0; i < bytes.length; i++) {
      if (bytes[i] >= 0x80 && bytes[i] <= 0xff) latinScore++;
    }

    return latinScore > 10 ? "ISO-8859-1" : "UTF-8";
  };

  const carregarArquivo = useCallback(async (file) => {
    setArquivo(file);
    setProcessando(true);
    setProgresso(0);

    const encoding = await detectarEncoding(file);

    Papa.parse(file, {
      encoding: encoding,
      delimiter: "",
      preview: 101,
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const cols = results.meta.fields || [];
        setColunas(cols);
        setColunasSelecionadas(cols);
        setPreview(results.data.slice(0, 5));

        Papa.parse(file, {
          encoding: encoding,
          preview: 1000,
          header: true,
          skipEmptyLines: true,
          complete: (sampleResults) => {
            const unicos = {};
            cols.forEach((col) => {
              const valores = [
                ...new Set(
                  sampleResults.data.map((row) => row[col]).filter(Boolean)
                ),
              ];
              if (valores.length <= 50) {
                unicos[col] = valores.sort();
              }
            });
            setValoresUnicos(unicos);
            setProcessando(false);
            setEtapa("config");
          },
        });
      },
      error: (error) => {
        alert("Erro ao ler arquivo: " + error.message);
        setProcessando(false);
      },
    });
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.currentTarget.classList.remove("dropzone-active");
      const file = e.dataTransfer.files[0];
      if (file && file.name.endsWith(".csv")) {
        carregarArquivo(file);
      }
    },
    [carregarArquivo]
  );

  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add("dropzone-active");
  };

  const handleDragLeave = (e) => {
    e.currentTarget.classList.remove("dropzone-active");
  };

  const handleFileSelect = useCallback(
    (e) => {
      const file = e.target.files[0];
      if (file) {
        carregarArquivo(file);
      }
    },
    [carregarArquivo]
  );

  const toggleColuna = (coluna) => {
    setColunasSelecionadas((prev) =>
      prev.includes(coluna)
        ? prev.filter((c) => c !== coluna)
        : [...prev, coluna]
    );
  };

  const selecionarTodas = () => setColunasSelecionadas([...colunas]);
  const limparSelecao = () => setColunasSelecionadas([]);

  const adicionarFiltro = () => {
    setFiltros([...filtros, { coluna: colunas[0], operador: "=", valor: "" }]);
  };

  const atualizarFiltro = (index, campo, valor) => {
    const novosFiltros = [...filtros];
    novosFiltros[index][campo] = valor;
    setFiltros(novosFiltros);
  };

  const removerFiltro = (index) => {
    setFiltros(filtros.filter((_, i) => i !== index));
  };

  const aplicaFiltro = (row, filtro) => {
    const valor = row[filtro.coluna]?.toString() || "";
    const filtroValor = filtro.valor;

    switch (filtro.operador) {
      case "=":
        return valor === filtroValor;
      case "!=":
        return valor !== filtroValor;
      case "contém":
        return valor.toLowerCase().includes(filtroValor.toLowerCase());
      case "começa com":
        return valor.toLowerCase().startsWith(filtroValor.toLowerCase());
      case "termina com":
        return valor.toLowerCase().endsWith(filtroValor.toLowerCase());
      case ">":
        return parseFloat(valor) > parseFloat(filtroValor);
      case "<":
        return parseFloat(valor) < parseFloat(filtroValor);
      case ">=":
        return parseFloat(valor) >= parseFloat(filtroValor);
      case "<=":
        return parseFloat(valor) <= parseFloat(filtroValor);
      default:
        return true;
    }
  };

  const processarArquivo = async () => {
    setProcessando(true);
    setProgresso(0);

    const encoding = await detectarEncoding(arquivo);
    const resultados = [];
    let total = 0;
    let filtradas = 0;

    Papa.parse(arquivo, {
      encoding: encoding,
      header: true,
      skipEmptyLines: true,
      chunk: (results, parser) => {
        total += results.data.length;

        results.data.forEach((row) => {
          const passaTodosFiltros =
            filtros.length === 0 || filtros.every((f) => aplicaFiltro(row, f));

          if (passaTodosFiltros) {
            const rowFiltrada = {};
            colunasSelecionadas.forEach((col) => {
              rowFiltrada[col] = row[col];
            });
            resultados.push(rowFiltrada);
            filtradas++;
          }
        });

        setProgresso(Math.round((results.meta.cursor / arquivo.size) * 100));
      },
      complete: () => {
        setTotalLinhas(total);
        setLinhasFiltradas(filtradas);
        setDadosFiltrados(resultados);
        setProcessando(false);
        setEtapa("resultado");
      },
      error: (error) => {
        alert("Erro ao processar: " + error.message);
        setProcessando(false);
      },
    });
  };

  const exportarCsv = () => {
    const csv = Papa.unparse(dadosFiltrados, { delimiter: ";" });
    const blob = new Blob(["\ufeff" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${arquivo.name.replace(".csv", "")}_filtrado.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const reiniciar = () => {
    setArquivo(null);
    setColunas([]);
    setColunasSelecionadas([]);
    setFiltros([]);
    setPreview([]);
    setDadosFiltrados([]);
    setEtapa("upload");
  };

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>🗳️ Filtro CSV — Dados</h1>
          <p>Filtre e exporte dados eleitorais para Power BI</p>
        </header>

        {etapa === "upload" && (
          <div className="card">
            <div
              className="dropzone"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => document.getElementById("fileInput").click()}
            >
              <div className="dropzone-icon">📂</div>
              <p className="dropzone-title">Arraste seu arquivo CSV aqui</p>
              <p className="dropzone-subtitle">ou clique para selecionar</p>
              <input
                id="fileInput"
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                style={{ display: "none" }}
              />
            </div>

            {processando && (
              <div className="loading">
                <p>Carregando arquivo...</p>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: "100%" }} />
                </div>
              </div>
            )}
          </div>
        )}

        {etapa === "config" && (
          <div className="card">
            <div className="file-info">
              <span className="file-icon">📄</span>
              <div>
                <strong>{arquivo.name}</strong>
                <span className="file-size">
                  {(arquivo.size / (1024 * 1024)).toFixed(2)} MB
                </span>
              </div>
            </div>

            <section className="section">
              <div className="section-title">
                <span>📋 Colunas para exportar</span>
                <span className="section-count">
                  ({colunasSelecionadas.length} de {colunas.length})
                </span>
              </div>

              <div className="quick-actions">
                <button className="quick-btn" onClick={selecionarTodas}>
                  Selecionar todas
                </button>
                <button className="quick-btn" onClick={limparSelecao}>
                  Limpar seleção
                </button>
              </div>

              <div className="columns-grid">
                {colunas.map((col) => (
                  <label key={col} className="column-item">
                    <input
                      type="checkbox"
                      checked={colunasSelecionadas.includes(col)}
                      onChange={() => toggleColuna(col)}
                    />
                    <span>{col}</span>
                  </label>
                ))}
              </div>
            </section>

            <section className="section">
              <div className="section-title">
                <span>🔍 Filtros</span>
                <span className="section-count">
                  (todos devem ser satisfeitos)
                </span>
              </div>

              {filtros.map((filtro, index) => (
                <div key={index} className="filter-row">
                  <select
                    value={filtro.coluna}
                    onChange={(e) =>
                      atualizarFiltro(index, "coluna", e.target.value)
                    }
                  >
                    {colunas.map((col) => (
                      <option key={col} value={col}>
                        {col}
                      </option>
                    ))}
                  </select>

                  <select
                    value={filtro.operador}
                    onChange={(e) =>
                      atualizarFiltro(index, "operador", e.target.value)
                    }
                  >
                    <option value="=">=</option>
                    <option value="!=">≠</option>
                    <option value="contém">contém</option>
                    <option value="começa com">começa com</option>
                    <option value="termina com">termina com</option>
                    <option value=">">&gt;</option>
                    <option value="<">&lt;</option>
                    <option value=">=">&ge;</option>
                    <option value="<=">&le;</option>
                  </select>

                  {valoresUnicos[filtro.coluna] ? (
                    <select
                      value={filtro.valor}
                      onChange={(e) =>
                        atualizarFiltro(index, "valor", e.target.value)
                      }
                    >
                      <option value="">-- selecione --</option>
                      {valoresUnicos[filtro.coluna].map((val) => (
                        <option key={val} value={val}>
                          {val}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={filtro.valor}
                      onChange={(e) =>
                        atualizarFiltro(index, "valor", e.target.value)
                      }
                      placeholder="Digite o valor..."
                    />
                  )}

                  <button
                    className="remove-btn"
                    onClick={() => removerFiltro(index)}
                  >
                    ×
                  </button>
                </div>
              ))}

              <button className="btn btn-secondary" onClick={adicionarFiltro}>
                + Adicionar filtro
              </button>
            </section>

            {preview.length > 0 && (
              <section className="section">
                <div className="section-title">
                  👁️ Preview (primeiras 5 linhas)
                </div>
                <div className="table-container">
                  <table className="preview-table">
                    <thead>
                      <tr>
                        {colunasSelecionadas.slice(0, 8).map((col) => (
                          <th key={col}>{col}</th>
                        ))}
                        {colunasSelecionadas.length > 8 && <th>...</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {preview.map((row, i) => (
                        <tr key={i}>
                          {colunasSelecionadas.slice(0, 8).map((col) => (
                            <td key={col}>{row[col]}</td>
                          ))}
                          {colunasSelecionadas.length > 8 && <td>...</td>}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            <div className="actions">
              <button className="btn btn-secondary" onClick={reiniciar}>
                ← Voltar
              </button>
              <button
                className="btn btn-primary"
                onClick={processarArquivo}
                disabled={colunasSelecionadas.length === 0}
              >
                Processar arquivo →
              </button>
            </div>

            {processando && (
              <div className="loading">
                <p>Processando... {progresso}%</p>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${progresso}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {etapa === "resultado" && (
          <div className="card">
            <div className="stats">
              <div className="stat-card">
                <div className="stat-value">
                  {totalLinhas.toLocaleString("pt-BR")}
                </div>
                <div className="stat-label">Linhas no original</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">
                  {linhasFiltradas.toLocaleString("pt-BR")}
                </div>
                <div className="stat-label">Linhas filtradas</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{colunasSelecionadas.length}</div>
                <div className="stat-label">Colunas selecionadas</div>
              </div>
            </div>

            {filtros.length > 0 && (
              <section className="section">
                <div className="section-title">🔍 Filtros aplicados</div>
                <div className="filters-applied">
                  {filtros.map((f, i) => (
                    <span key={i} className="filter-tag">
                      {f.coluna} {f.operador} "{f.valor}"
                    </span>
                  ))}
                </div>
              </section>
            )}

            <section className="section">
              <div className="section-title">📊 Dados filtrados</div>
              <div className="table-container">
                <table className="preview-table">
                  <thead>
                    <tr>
                      {colunasSelecionadas.slice(0, 10).map((col) => (
                        <th key={col}>{col}</th>
                      ))}
                      {colunasSelecionadas.length > 10 && <th>...</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {dadosFiltrados.slice(0, 100).map((row, i) => (
                      <tr key={i}>
                        {colunasSelecionadas.slice(0, 10).map((col) => (
                          <td key={col}>{row[col]}</td>
                        ))}
                        {colunasSelecionadas.length > 10 && <td>...</td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {dadosFiltrados.length > 100 && (
                <p className="table-info">
                  Mostrando 100 de{" "}
                  {dadosFiltrados.length.toLocaleString("pt-BR")} linhas
                </p>
              )}
            </section>

            <div className="actions">
              <button
                className="btn btn-secondary"
                onClick={() => setEtapa("config")}
              >
                ← Ajustar filtros
              </button>
              <button className="btn btn-primary" onClick={exportarCsv}>
                ⬇️ Exportar CSV para Power BI
              </button>
              <button className="btn btn-secondary" onClick={reiniciar}>
                Novo arquivo
              </button>
            </div>
          </div>
        )}

        <footer className="footer">
          <p>
            Desenvolvido para facilitar a análise de dados eleitorais do TSE
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
