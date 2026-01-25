"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name || undefined, email, password })
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data?.error ?? "Erro ao cadastrar");
      setLoading(false);
      return;
    }

    router.push("/login");
  }

  return (
    <div className="container" style={{ maxWidth: 480 }}>
      <h1>Criar conta</h1>
      <div className="card">
        <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
          <div>
            <label className="small">Nome (opcional)</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="small">Email</label>
            <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
          </div>
          <div>
            <label className="small">Senha</label>
            <input className="input" value={password} onChange={(e) => setPassword(e.target.value)} type="password" required minLength={6} />
          </div>

          {error ? <div className="small" style={{ color: "#b91c1c" }}>{error}</div> : null}

          <button className="btn btn-primary" disabled={loading} type="submit">
            {loading ? "Criando..." : "Criar"}
          </button>
        </form>
      </div>

      <p className="small" style={{ marginTop: 12 }}>
        Já tem conta? <Link href="/login">Entrar</Link>
      </p>
    </div>
  );
}
