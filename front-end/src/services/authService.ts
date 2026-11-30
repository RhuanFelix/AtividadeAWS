
import api from "./api";
import type { LoginFormData } from "../interfaces/ILogin";

export interface CadastroPayload {
  nome: string;
  email: string;
  senha: string;
  tipoUsuario: "user" | "admin";
}

export interface LoginResponse {
  token: string;
  usuario: {
    id: string;
    nome: string;
    email: string;
    tipoUsuario: "user" | "admin";
  };
}

// Cadastro de usuário
export async function cadastrarUsuario(data: CadastroPayload) {
  const response = await api.post("/auth/register", data);

  return response.data;
}

// Login de usuário
export async function realizarLogin(data: LoginFormData) {
  const response = await api.post<LoginResponse>("/auth/login", data);

  return response.data;
}
