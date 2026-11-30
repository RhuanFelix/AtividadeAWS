
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";
import "./Cadastro.css";

interface CadastroFormData {
  nome: string;
  email: string;
  senha: string;
  confirmarSenha: string;
  tipoUsuario: "user" | "admin";
  regra: "USER" | "ADMIN";
}

function Cadastro() {
  const [formData, setFormData] = useState<CadastroFormData>({
    nome: "",
    email: "",
    senha: "",
    confirmarSenha: "",
    tipoUsuario: "user",
    regra: "USER",
  });

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "tipoUsuario"
        ? { regra: value === "admin" ? "ADMIN" : "USER" }
        : {}),
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (formData.senha !== formData.confirmarSenha) {
      alert("As senhas não coincidem!");
      return;
    }

    // Dados preparados para envio ao backend
    const dadosCadastro = {
      nome: formData.nome,
      email: formData.email,
      senha: formData.senha,
      tipoUsuario: formData.tipoUsuario,
      regra: formData.regra,
    };

    console.log("Dados do cadastro:", dadosCadastro);

    alert("Cadastro realizado com sucesso!");
  };

  return (
    <main className="cadastro-container">
      <form className="cadastro-form" onSubmit={handleSubmit}>
        <h1>Criar conta</h1>

        <p>Preencha seus dados para realizar o cadastro.</p>

        <div className="cadastro-group">
          <label htmlFor="nome">Nome completo</label>

          <input
            type="text"
            id="nome"
            name="nome"
            placeholder="Digite seu nome completo"
            value={formData.nome}
            onChange={handleChange}
            required
          />
        </div>

        <div className="cadastro-group">
          <label htmlFor="email">E-mail</label>

          <input
            type="email"
            id="email"
            name="email"
            placeholder="Digite seu e-mail"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="cadastro-group">
          <label htmlFor="tipoUsuario">Tipo de conta</label>

          <select
            id="tipoUsuario"
            name="tipoUsuario"
            value={formData.tipoUsuario}
            onChange={handleChange}
            required
          >
            <option value="user">Usuário</option>
            <option value="admin">Administrador</option>
          </select>
        </div>

        <div className="cadastro-group">
          <label htmlFor="senha">Senha</label>

          <input
            type="password"
            id="senha"
            name="senha"
            placeholder="Crie uma senha"
            value={formData.senha}
            onChange={handleChange}
            minLength={6}
            required
          />
        </div>

        <div className="cadastro-group">
          <label htmlFor="confirmarSenha">Confirmar senha</label>

          <input
            type="password"
            id="confirmarSenha"
            name="confirmarSenha"
            placeholder="Digite sua senha novamente"
            value={formData.confirmarSenha}
            onChange={handleChange}
            minLength={6}
            required
          />
        </div>

        <button type="submit">
          Cadastrar
        </button>

        <div className="cadastro-login-link">
          <span>Já possui uma conta?</span>
          <Link to="/">Fazer login</Link>
        </div>
      </form>
    </main>
  );
}

export default Cadastro;