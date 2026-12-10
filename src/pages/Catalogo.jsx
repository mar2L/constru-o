import { useState } from "react";

export default function Catalogo({
  produtos = [],
  onAdicionarProduto,
  onRemoverProduto,
}) {
  const [busca, setBusca] = useState("");
  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState("Básicos / Cimento");
  const [quantidade, setQuantidade] = useState("20");
  const [unidade, setUnidade] = useState("sacos");
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!nome.trim() || enviando) return;

    setEnviando(true);
    try {
      await onAdicionarProduto({
        nome,
        categoria,
        quantidade: Number(quantidade) || 0,
        unidade,
      });
      setNome("");
      setQuantidade("20");
    } finally {
      setEnviando(false);
    }
  }

  const filtrados = produtos.filter(
    (p) =>
      p.nome.toLowerCase().includes(busca.toLowerCase()) ||
      (p.categoria || "").toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Catálogo de Materiais</h1>
          <p>Cadastro de insumos, categorias e controlo de quantidades</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: "22px" }}>
        <h2 style={{ fontSize: "1.05rem", marginBottom: "12px" }}>
          Novo Material
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <input
              type="text"
              className="input"
              placeholder="Ex: Cimento CP-II 50kg, Vergalhão 10mm..."
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
            <select
              className="select"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
            >
              <option value="Básicos / Cimento">Básicos / Cimento</option>
              <option value="Estrutura / Aço">Estrutura / Aço</option>
              <option value="Hidráulica">Hidráulica</option>
              <option value="Elétrica">Elétrica</option>
              <option value="Acabamento">Acabamento</option>
            </select>
            <input
              type="number"
              min="0"
              className="input"
              placeholder="Quantidade"
              value={quantidade}
              onChange={(e) => setQuantidade(e.target.value)}
              required
            />
            <select
              className="select"
              value={unidade}
              onChange={(e) => setUnidade(e.target.value)}
            >
              <option value="sacos">sacos</option>
              <option value="un">un</option>
              <option value="m³">m³</option>
              <option value="barras">barras</option>
              <option value="caixas">caixas</option>
            </select>
          </div>
          <button type="submit" className="btn-primary" disabled={enviando}>
            {enviando ? "A guardar..." : "Adicionar Material"}
          </button>
        </form>
      </div>

      <div className="card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            marginBottom: "14px",
            flexWrap: "wrap",
          }}
        >
          <h2 style={{ fontSize: "1.05rem" }}>
            Estoque Atual ({filtrados.length})
          </h2>
          <input
            type="text"
            className="input"
            style={{ maxWidth: "280px" }}
            placeholder="Pesquisar material ou categoria..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Material</th>
                <th>Categoria</th>
                <th>Quantidade</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ color: "var(--muted)" }}>
                    Nenhum material encontrado.
                  </td>
                </tr>
              ) : (
                filtrados.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.nome}</strong>
                    </td>
                    <td>{p.categoria}</td>
                    <td>
                      <span className="badge">
                        {p.quantidade} {p.unidade}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={() => onRemoverProduto(p.id)}
                      >
                        Remover
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}