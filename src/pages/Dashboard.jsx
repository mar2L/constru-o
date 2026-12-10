export default function Dashboard({
  modoVisual,
  usarSupabase,
  produtos = [],
  movimentacoes = [],
}) {
  const totalProdutos = produtos.length;
  const totalUnidadesEstoque = produtos.reduce(
    (acc, item) => acc + (Number(item.quantidade) || 0),
    0
  );
  const totalMovimentacoes = movimentacoes.length;
  const itensBaixoEstoque = produtos.filter(
    (item) => (Number(item.quantidade) || 0) <= 10
  ).length;

  const fonteTexto = usarSupabase
    ? "conectado ao Supabase"
    : modoVisual
    ? "Modo Visual (guardado no navegador)"
    : "dados locais";

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Painel de Materiais & Estoque</h1>
          <p>
            Resumo em tempo real dos materiais e movimentações ({fonteTexto})
          </p>
        </div>
      </div>

      <div className="grid-cards">
        <div className="card">
          <div className="stat-label">Materiais Cadastrados</div>
          <div className="stat-value">{totalProdutos}</div>
          <div className="stat-hint">Atualiza ao adicionar ou remover</div>
        </div>

        <div className="card">
          <div className="stat-label">Volume Total em Estoque</div>
          <div className="stat-value">{totalUnidadesEstoque}</div>
          <div className="stat-hint">Soma das quantidades cadastradas</div>
        </div>

        <div className="card">
          <div className="stat-label">Movimentações</div>
          <div className="stat-value">{totalMovimentacoes}</div>
          <div className="stat-hint">Entradas e saídas registadas</div>
        </div>

        <div className="card">
          <div className="stat-label">Estoque Baixo (&le; 10)</div>
          <div className="stat-value">{itensBaixoEstoque}</div>
          <div className="stat-hint">Itens que merecem reposição</div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ fontSize: "1.15rem", marginBottom: "14px" }}>
          Últimas Movimentações ({movimentacoes.length})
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
              </tr>
            </thead>
            <tbody>
              {movimentacoes.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ color: "var(--muted)" }}>
                    Nenhuma movimentação registada ainda. Vá a{" "}
                    <strong>Movimentações</strong> para adicionar.
                  </td>
                </tr>
              ) : (
                movimentacoes.slice(0, 6).map((mov) => (
                  <tr key={mov.id}>
                    <td>
                      <strong>{mov.data_label || "Hoje"}</strong>
                    </td>
                    <td>{mov.produto}</td>
                    <td>
                      <span className="badge">{mov.tipo}</span>
                    </td>
                    <td>{mov.quantidade}</td>
                    <td>{mov.observacao}</td>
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