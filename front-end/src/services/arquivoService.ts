
import api from "./api";

export interface ConsultaArquivoResponse {
  url: string;
}

export interface ArquivoMetadados {
  id: number;
  nomeOriginal: string;
  bucket: string;
  chaveS3: string;
  tipoConteudo: string;
  tamanho: number;
  enviadoEm: string;
  enviadoPor: string;
  link: string;
}

export interface PaginaArquivos {
  content: ArquivoMetadados[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

// GET /api/files?page=0&size=20
// Lista os metadados dos arquivos de forma paginada.
export async function listarArquivos(page = 0, size = 20) {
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
