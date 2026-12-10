import { useState } from "react";

export default function Movimentacoes({
  produtos = [],
  movimentacoes = [],
  onRegistrarMovimentacao,
  onRemoverMovimentacao,
}) {
  const [produto, setProduto] = useState("");
  const [tipo, setTipo] = useState("Entrada");
  const [quantidade, setQuantidade] = useState("5");
  const [observacao, setObservacao] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!produto.trim() || enviando) return;

    setEnviando(true);
    try {
      await onRegistrarMovimentacao({
        produto,
        tipo,
        quantidade: Number(quantidade) || 1,
        observacao,
      });
      setProduto("");
      setQuantidade("5");
      setObservacao("");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Entradas & Saídas de Materiais</h1>
          <p>Registe compras, entregas na obra e retiradas do estoque</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: "22px" }}>
        <h2 style={{ fontSize: "1.05rem", marginBottom: "12px" }}>
          Registrar Movimentação
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <input
              type="text"
              className="input"
              list="lista-materiais-sugeridos"
              placeholder="Nome do material"
              value={produto}
              onChange={(e) => setProduto(e.target.value)}
              required
            />
            <datalist id="lista-materiais-sugeridos">
              {produtos.map((p) => (
                <option key={p.id} value={p.nome} />
              ))}
            </datalist>

            <select
              className="select"
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
            >
              <option value="Entrada">Entrada (+ estoque)</option>
              <option value="Saída">Saída (- estoque)</option>
            </select>

            <input
              type="number"
              min="1"
              className="input"
              placeholder="Quantidade"
              value={quantidade}
              onChange={(e) => setQuantidade(e.target.value)}
              required
            />

            <input
              type="text"
              className="input"
              placeholder="Obra / fornecedor / observação"
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-primary" disabled={enviando}>
            {enviando ? "A guardar..." : "Guardar Movimentação"}
          </button>
        </form>
      </div>

      <div className="card">
        <h2 style={{ fontSize: "1.05rem", marginBottom: "14px" }}>
          Histórico de Movimentações ({movimentacoes.length})
        </h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Quando</th>
                <th>Material</th>
                <th>Tipo</th>
                <th>Qtd</th>
                <th>Observação</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {movimentacoes.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ color: "var(--muted)" }}>
                    Nenhuma movimentação registada ainda.
                  </td>
                </tr>
              ) : (
                movimentacoes.map((m) => (
                  <tr key={m.id}>
                    <td>{m.data_label || "Hoje"}</td>
                    <td>
                      <strong>{m.produto}</strong>
                    </td>
                    <td>
                      <span className="badge">{m.tipo}</span>
                    </td>
                    <td>{m.quantidade}</td>
                    <td>{m.observacao}</td>
                    <td>
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={() => onRemoverMovimentacao(m.id)}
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