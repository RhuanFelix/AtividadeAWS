
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { cadastrarUsuario } from "../../services/authService";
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
  const navigate = useNavigate();
  const [formData, setFormData] = useState<CadastroFormData>({
    nome: "",
    email: "",
    senha: "",
    confirmarSenha: "",
    tipoUsuario: "user",
    regra: "USER",
  });
  const [carregando, setCarregando] = useState(false);
  const [erroCadastro, setErroCadastro] = useState("");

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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErroCadastro("");

    if (formData.senha !== formData.confirmarSenha) {
      setErroCadastro("As senhas não coincidem.");
      return;
    }

    try {
      setCarregando(true);
      await cadastrarUsuario({
        nome: formData.nome,
        email: formData.email,
        senha: formData.senha,
        regra: formData.regra,
      });

      alert("Cadastro realizado com sucesso. Faça login para continuar.");
      navigate("/");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setErroCadastro(
          error.response?.data?.message ||
            "Não foi possível realizar o cadastro. Verifique os dados ou tente outro e-mail."
        );
      } else {
        setErroCadastro("Ocorreu um erro inesperado ao realizar o cadastro.");
      }
    } finally {
      setCarregando(false);
    }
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
            minLength={8}
            pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}"
            title="Use pelo menos 8 caracteres, incluindo maiúscula, minúscula, número e símbolo."
            required
          />
          <small>Use 8 ou mais caracteres, com maiúscula, minúscula, número e símbolo.</small>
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
            minLength={8}
            required
          />
        </div>

        {erroCadastro && <p role="alert" className="cadastro-erro">{erroCadastro}</p>}

        <button type="submit" disabled={carregando}>
          {carregando ? "Cadastrando..." : "Cadastrar"}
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
