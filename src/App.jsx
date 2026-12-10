import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Catalogo from "./pages/Catalogo";
import Movimentacoes from "./pages/Movimentacoes";

const VISUAL_MODE_KEY = "obra_stock_modo_visual";
const PRODUTOS_STORAGE_KEY = "obra_stock_produtos_v1";
const MOVIMENTACOES_STORAGE_KEY = "obra_stock_movimentacoes_v1";

const PRODUTOS_INICIAIS = [
  {
    id: 1,
    nome: "Cimento CP-II 50kg",
    categoria: "Básicos / Cimento",
    quantidade: 45,
    unidade: "sacos",
  },
  {
    id: 2,
    nome: "Vergalhão CA-50 10mm (12m)",
    categoria: "Estrutura / Aço",
    quantidade: 8,
    unidade: "barras",
  },
  {
    id: 3,
    nome: "Areia Média Lavada",
    categoria: "Básicos / Cimento",
    quantidade: 6,
    unidade: "m³",
  },
];

const MOVIMENTACOES_INICIAIS = [
  {
    id: 1,
    produto: "Cimento CP-II 50kg",
    tipo: "Entrada",
    quantidade: 20,
    observacao: "Entrega fornecedor central",
    data_label: "Hoje",
  },
  {
    id: 2,
    produto: "Vergalhão CA-50 10mm (12m)",
    tipo: "Saída",
    quantidade: 12,
    observacao: "Fundação Bloco A",
    data_label: "Hoje",
  },
];

function lerStorage(chave, fallback) {
  try {
    const bruto = localStorage.getItem(chave);
    if (!bruto) return fallback;
    const parsed = JSON.parse(bruto);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function salvarStorage(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // ignora erro de storage
  }
}

export default function App() {
  const [session, setSession] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [modoVisual, setModoVisual] = useState(() => {
    try {
      return localStorage.getItem(VISUAL_MODE_KEY) === "true";
    } catch {
      return false;
    }
  });

  const [abaAtiva, setAbaAtiva] = useState("dashboard");
  const [produtos, setProdutos] = useState(() =>
    lerStorage(PRODUTOS_STORAGE_KEY, PRODUTOS_INICIAIS)
  );
  const [movimentacoes, setMovimentacoes] = useState(() =>
    lerStorage(MOVIMENTACOES_STORAGE_KEY, MOVIMENTACOES_INICIAIS)
  );
  const [carregandoDados, setCarregandoDados] = useState(false);

  const usarSupabase = Boolean(session && !modoVisual && supabase);

  useEffect(() => {
    let ativo = true;

    if (!supabase) {
      setCheckingAuth(false);
      return;
    }

    async function verificarSessao() {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (ativo) {
          setSession(data?.session ?? null);
        }
      } catch (error) {
        console.error("Erro ao verificar sessão:", error);
      } finally {
        if (ativo) setCheckingAuth(false);
      }
    }

    verificarSessao();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, novaSessao) => {
        if (ativo) {
          setSession(novaSessao ?? null);
        }
      }
    );

    return () => {
      ativo = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session && !modoVisual) return;

    let ativo = true;

    async function carregarDados() {
      if (!usarSupabase) {
        setProdutos(lerStorage(PRODUTOS_STORAGE_KEY, PRODUTOS_INICIAIS));
        setMovimentacoes(
          lerStorage(MOVIMENTACOES_STORAGE_KEY, MOVIMENTACOES_INICIAIS)
        );
        return;
      }

      setCarregandoDados(true);
      try {
        const [resProdutos, resMovimentacoes] = await Promise.all([
          supabase
            .from("produtos")
            .select("id, nome, categoria, quantidade, unidade")
            .order("id", { ascending: false }),
          supabase
            .from("movimentacoes")
            .select("id, produto, tipo, quantidade, observacao, data_label")
            .order("id", { ascending: false }),
        ]);

        if (resProdutos.error) throw resProdutos.error;
        if (resMovimentacoes.error) throw resMovimentacoes.error;

        if (ativo) {
          setProdutos(resProdutos.data ?? []);
          setMovimentacoes(resMovimentacoes.data ?? []);
        }
      } catch (error) {
        console.error("Erro ao carregar dados do Supabase:", error);
      } finally {
        if (ativo) setCarregandoDados(false);
      }
    }

    carregarDados();

    return () => {
      ativo = false;
    };
  }, [session, modoVisual, usarSupabase]);

  async function adicionarProduto({ nome, categoria, quantidade, unidade }) {
    const novoItem = {
      id: Date.now(),
      nome: nome.trim(),
      categoria: categoria || "Básicos / Cimento",
      quantidade: Number(quantidade) || 0,
      unidade: unidade || "un",
    };

    if (usarSupabase) {
      const { data, error } = await supabase
        .from("produtos")
        .insert({
          nome: novoItem.nome,
          categoria: novoItem.categoria,
          quantidade: novoItem.quantidade,
          unidade: novoItem.unidade,
        })
        .select("id, nome, categoria, quantidade, unidade")
        .single();

      if (error) {
        console.error("Erro ao guardar material:", error);
        return;
      }

      setProdutos((prev) => [data, ...prev]);
      return;
    }

    setProdutos((prev) => {
      const atualizado = [novoItem, ...prev];
      salvarStorage(PRODUTOS_STORAGE_KEY, atualizado);
      return atualizado;
    });
  }

  async function removerProduto(id) {
    if (usarSupabase) {
      const { error } = await supabase.from("produtos").delete().eq("id", id);
      if (error) {
        console.error("Erro ao remover material:", error);
        return;
      }
      setProdutos((prev) => prev.filter((p) => p.id !== id));
      return;
    }

    setProdutos((prev) => {
      const atualizado = prev.filter((p) => p.id !== id);
      salvarStorage(PRODUTOS_STORAGE_KEY, atualizado);
      return atualizado;
    });
  }

  async function registrarMovimentacao({
    produto,
    tipo,
    quantidade,
    observacao,
  }) {
    const nomeLimpo = produto.trim();
    const qtdLimpa = Number(quantidade) || 1;
    const novaMov = {
      id: Date.now(),
      produto: nomeLimpo,
      tipo,
      quantidade: qtdLimpa,
      observacao: observacao.trim() || "Movimentação de estoque",
      data_label: "Agora",
    };

    const delta = tipo === "Saída" ? -qtdLimpa : qtdLimpa;

    if (usarSupabase) {
      const { data, error } = await supabase
        .from("movimentacoes")
        .insert({
          produto: novaMov.produto,
          tipo: novaMov.tipo,
          quantidade: novaMov.quantidade,
          observacao: novaMov.observacao,
          data_label: novaMov.data_label,
        })
        .select("id, produto, tipo, quantidade, observacao, data_label")
        .single();

      if (error) {
        console.error("Erro ao registar movimentação:", error);
        return;
      }

      setMovimentacoes((prev) => [data, ...prev]);

      const alvo = produtos.find(
        (p) => p.nome.toLowerCase() === nomeLimpo.toLowerCase()
      );
      if (alvo) {
        const novaQtd = Math.max(0, (Number(alvo.quantidade) || 0) + delta);
        await supabase
          .from("produtos")
          .update({ quantidade: novaQtd })
          .eq("id", alvo.id);

        setProdutos((prev) =>
          prev.map((p) => (p.id === alvo.id ? { ...p, quantidade: novaQtd } : p))
        );
      }
      return;
    }

    setMovimentacoes((prev) => {
      const atualizado = [novaMov, ...prev];
      salvarStorage(MOVIMENTACOES_STORAGE_KEY, atualizado);
      return atualizado;
    });

    setProdutos((prev) => {
      const atualizado = prev.map((p) =>
        p.nome.toLowerCase() === nomeLimpo.toLowerCase()
          ? {
              ...p,
              quantidade: Math.max(0, (Number(p.quantidade) || 0) + delta),
            }
          : p
      );
      salvarStorage(PRODUTOS_STORAGE_KEY, atualizado);
      return atualizado;
    });
  }

  async function removerMovimentacao(id) {
    if (usarSupabase) {
      const { error } = await supabase
        .from("movimentacoes")
        .delete()
        .eq("id", id);
      if (error) {
        console.error("Erro ao remover movimentação:", error);
        return;
      }
      setMovimentacoes((prev) => prev.filter((m) => m.id !== id));
      return;
    }

    setMovimentacoes((prev) => {
      const atualizado = prev.filter((m) => m.id !== id);
      salvarStorage(MOVIMENTACOES_STORAGE_KEY, atualizado);
      return atualizado;
    });
  }

  function ativarModoVisual() {
    try {
      localStorage.setItem(VISUAL_MODE_KEY, "true");
    } catch {
      // ignora erro de storage
    }
    setModoVisual(true);
  }

  async function sair() {
    try {
      localStorage.removeItem(VISUAL_MODE_KEY);
    } catch {
      // ignora erro de storage
    }
    setModoVisual(false);

    if (supabase && session) {
      await supabase.auth.signOut();
    }
    setSession(null);
  }

  if (checkingAuth) {
    return <div className="loading-screen">A carregar estoque...</div>;
  }

  if (!session && !modoVisual) {
    return <Login onEntrarModoVisual={ativarModoVisual} />;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand">
            <div className="brand-badge">MC</div>
            <div>
              <div className="brand-title">ObraStock Materiais</div>
              <div className="brand-sub">Estoque & Obras</div>
            </div>
          </div>

          <nav className="nav-list">
            <button
              className={`nav-btn ${abaAtiva === "dashboard" ? "active" : ""}`}
              onClick={() => setAbaAtiva("dashboard")}
            >
              Painel Geral
            </button>
            <button
              className={`nav-btn ${abaAtiva === "catalogo" ? "active" : ""}`}
              onClick={() => setAbaAtiva("catalogo")}
            >
              Catálogo
            </button>
            <button
              className={`nav-btn ${
                abaAtiva === "movimentacoes" ? "active" : ""
              }`}
              onClick={() => setAbaAtiva("movimentacoes")}
            >
              Movimentações
            </button>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="mode-pill">
            {modoVisual
              ? "Modo Visual Ativo"
              : usarSupabase
              ? session?.user?.email
              : "Sem .env (Modo Local)"}
          </div>
          <button className="logout-btn" onClick={sair}>
            Terminar sessão
          </button>
        </div>
      </aside>

      <main className="main-area">
        {carregandoDados && (
          <div
            style={{
              marginBottom: "14px",
              fontSize: "0.85rem",
              fontWeight: 600,
              color: "var(--primary-dark)",
            }}
          >
            A sincronizar dados com o Supabase...
          </div>
        )}

        {abaAtiva === "dashboard" && (
          <Dashboard
            modoVisual={modoVisual}
            usarSupabase={usarSupabase}
            produtos={produtos}
            movimentacoes={movimentacoes}
          />
        )}
        {abaAtiva === "catalogo" && (
          <Catalogo
            produtos={produtos}
            onAdicionarProduto={adicionarProduto}
            onRemoverProduto={removerProduto}
          />
        )}
        {abaAtiva === "movimentacoes" && (
          <Movimentacoes
            produtos={produtos}
            movimentacoes={movimentacoes}
            onRegistrarMovimentacao={registrarMovimentacao}
            onRemoverMovimentacao={removerMovimentacao}
          />
        )}
      </main>
    </div>
  );
}