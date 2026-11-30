
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import type { LoginFormData } from "../../interfaces/ILogin";
import { realizarLogin } from "../../services/authService";

import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    senha: "",
  });

  const [carregando, setCarregando] = useState(false);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setCarregando(true);

      const resposta = await realizarLogin(formData);

      console.log("Login realizado:", resposta);

      // Armazena o token recebido do backend
      localStorage.setItem("token", resposta.token);

      alert("Login realizado com sucesso!");

      // Redireciona para a página de arquivos
      navigate("/arquivos");

    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error("Erro da API:", error.response?.data);

        alert(
          error.response?.data?.message ||
          "Não foi possível realizar o login. Verifique suas credenciais."
        );
      } else {
        console.error("Erro inesperado:", error);

        alert("Ocorreu um erro inesperado.");
      }
    } finally {
      setCarregando(false);
    }
  };

  return (
    <main className="login-container">
      <form className="login-form" onSubmit={handleSubmit}>
        <h1>Bem-vindo!</h1>

        <p>Entre com suas credenciais para continuar.</p>

        <div className="form-group">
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

        <div className="form-group">
          <label htmlFor="senha">Senha</label>

          <input
            type="password"
            id="senha"
            name="senha"
            placeholder="Digite sua senha"
            value={formData.senha}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" disabled={carregando}>
          {carregando ? "Entrando..." : "Entrar"}
        </button>

        <div className="cadastro-link">
          <span>Não possui uma conta?</span>

          <Link to="/cadastro">
            Fazer cadastro
          </Link>
        </div>
      </form>
    </main>
  );
}

export default Login;
