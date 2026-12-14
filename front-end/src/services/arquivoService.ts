
import api from "./api";

export interface ConsultaArquivoResponse {
  url: string;
}

export interface ArquivoItem {
  fileName: string;
  downloadUrl: string;
  size?: number;
  contentType?: string;
  lastModified?: string;
}

export interface PaginaArquivos {
  content: ArquivoItem[];
  number: number;
  totalPages: number;
  totalElements: number;
}

export async function listarArquivos(page = 0, size = 10) {
  const response = await api.get<PaginaArquivos>("/files", {
    params: { page, size },
  });

  return response.data;
}

// POST /api/files/upload
// Envia o arquivo utilizando MultipartFile (multipart/form-data).
export async function uploadArquivo(arquivo: File) {
  const formData = new FormData();

  formData.append("file", arquivo);

  const response = await api.post(
    "/files/upload",
    formData
  );

  return response.data;
}

// GET /api/files/download/{nomeArquivo}
// Consulta o arquivo pelo nome e recebe sua URL.
export async function consultarArquivo(nome: string) {
  const response = await api.get<ConsultaArquivoResponse>(
    `/files/download/${encodeURIComponent(nome)}`
  );

  return response.data;
}
