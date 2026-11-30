
import api from "./api";

export interface ConsultaArquivoResponse {
  url: string;
}

// POST /api/files/upload
// Envia o arquivo utilizando MultipartFile (multipart/form-data).
export async function uploadArquivo(arquivo: File) {
  const formData = new FormData();

  formData.append("arquivo", arquivo);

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
