import { useState } from "react";
import { supabase } from "../lib/supabase";
import "./Login.css";

export default function Login({ onEntrarModoVisual }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setErro("");

    if (!supabase) {
      setErro(
        "Supabase ainda não configurado no .env. Clique em 'Explorar no Modo Visual' abaixo."
      );
      return;
    }

    setCarregando(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password: senha,
      });
      if (error) throw error;
    } catch (err) {
      setErro(err.message || "Não foi possível entrar. Verifique seus dados.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">MC</div>
          <h1>ObraStock Materiais</h1>
          <p>Gestão de estoque, obras e movimentações de construção</p>
        </div>

        <form className="login-form" onSubmit={handleLogin}>
          <label className="login-label">
            E-mail do responsável
            <input
              type="email"
              className="input"
              placeholder="estoque@obra.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="login-label">
            Senha
            <input
              type="password"
              className="input"
              placeholder="••••••••"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
            />
          </label>

          {erro && <div className="login-error">{erro}</div>}

          <button type="submit" className="btn-primary" disabled={carregando}>
            {carregando ? "Entrando..." : "Entrar no Estoque"}
          </button>
        </form>

        <div className="login-divider">ou acesse sem login para testar</div>

        <button
          type="button"
          className="visual-btn"
          onClick={onEntrarModoVisual}
        >
          Explorar no Modo Visual
        </button>
      </div>
    </div>
  );
}