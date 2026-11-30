
import { useState, type ChangeEvent, type FormEvent } from "react";
import axios from "axios";
import {
  uploadArquivo,
  consultarArquivo,
} from "../../services/arquivoService";

import "./Arquivos.css";

function Arquivos() {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [nomeArquivo, setNomeArquivo] = useState("");
  const [urlArquivo, setUrlArquivo] = useState("");

  const [carregandoUpload, setCarregandoUpload] = useState(false);
  const [carregandoConsulta, setCarregandoConsulta] = useState(false);

  const [mensagemUpload, setMensagemUpload] = useState("");
  const [erroUpload, setErroUpload] = useState("");
  const [erroConsulta, setErroConsulta] = useState("");
  const [mensagemCopia, setMensagemCopia] = useState("");

  const handleArquivoChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const arquivoSelecionado = event.target.files?.[0] ?? null;

    setArquivo(arquivoSelecionado);
    setMensagemUpload("");
    setErroUpload("");
  };

  const handleUpload = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!arquivo) {
      setErroUpload("Selecione um arquivo antes de continuar.");
      return;
    }

    try {
      setCarregandoUpload(true);
      setMensagemUpload("");
      setErroUpload("");

      await uploadArquivo(arquivo);

      setMensagemUpload("Arquivo enviado com sucesso!");
      setArquivo(null);

      const input = document.getElementById(
        "arquivo"
      ) as HTMLInputElement | null;

      if (input) {
        input.value = "";
      }
    } catch (error) {
      console.error("Erro no upload:", error);

      if (axios.isAxiosError(error)) {
        setErroUpload(
          error.response?.data?.message ||
          "Não foi possível enviar o arquivo."
        );
      } else {
        setErroUpload("Ocorreu um erro inesperado.");
      }
    } finally {
      setCarregandoUpload(false);
    }
  };

  const handleConsulta = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!nomeArquivo.trim()) {
      setErroConsulta("Digite o nome do arquivo.");
      return;
    }

    try {
      setCarregandoConsulta(true);
      setErroConsulta("");
      setUrlArquivo("");
      setMensagemCopia("");

      const resposta = await consultarArquivo(nomeArquivo.trim());

      setUrlArquivo(resposta.url);
    } catch (error) {
      console.error("Erro na consulta:", error);

      if (axios.isAxiosError(error)) {
        setErroConsulta(
          error.response?.data?.message ||
          "Arquivo não encontrado ou erro na consulta."
        );
      } else {
        setErroConsulta("Ocorreu um erro inesperado.");
      }
    } finally {
      setCarregandoConsulta(false);
    }
  };

  const copiarUrl = async () => {
    try {
      await navigator.clipboard.writeText(urlArquivo);
      setMensagemCopia("URL copiada com sucesso!");
    } catch {
      setMensagemCopia("Não foi possível copiar a URL.");
    }
  };

  return (
    <main className="arquivos-container">

      <header className="arquivos-header">
        <div>
          <h1>Gerenciamento de arquivos</h1>
          <p>
            Faça upload e consulte arquivos armazenados na nuvem.
          </p>
        </div>
      </header>

      <div className="arquivos-content">

        {/* UPLOAD */}
        <section className="arquivo-card">

          <div className="arquivo-card-header">
            <div className="arquivo-icon">
              <span>↑</span>
            </div>

            <div>
              <h2>Enviar arquivo</h2>
              <p>
                Selecione um arquivo para enviar ao armazenamento.
              </p>
            </div>
          </div>

          <form onSubmit={handleUpload}>

            <div className="arquivo-input-group">
              <label htmlFor="arquivo">
                Selecionar arquivo
              </label>

              <input
                type="file"
                id="arquivo"
                onChange={handleArquivoChange}
              />
            </div>

            {arquivo && (
              <div className="arquivo-selecionado">
                <span>Arquivo selecionado</span>

                <strong>{arquivo.name}</strong>

                <small>
                  {(arquivo.size / 1024).toFixed(2)} KB
                </small>
              </div>
            )}

            <button
              type="submit"
              className="arquivo-button"
              disabled={!arquivo || carregandoUpload}
            >
              {carregandoUpload
                ? "Enviando arquivo..."
                : "Fazer upload"}
            </button>

            {mensagemUpload && (
              <p className="arquivo-mensagem sucesso">
                {mensagemUpload}
              </p>
            )}

            {erroUpload && (
              <p className="arquivo-mensagem erro">
                {erroUpload}
              </p>
            )}

          </form>
        </section>

        {/* CONSULTA */}
        <section className="arquivo-card">

          <div className="arquivo-card-header">
            <div className="arquivo-icon consulta-icon">
              <span>⌕</span>
            </div>

            <div>
              <h2>Consultar arquivo</h2>
              <p>
                Informe o nome do arquivo para localizar sua URL.
              </p>
            </div>
          </div>

          <form onSubmit={handleConsulta}>

            <div className="arquivo-input-group">
              <label htmlFor="nomeArquivo">
                Nome do arquivo
              </label>

              <input
                type="text"
                id="nomeArquivo"
                placeholder="Ex.: imagem-produto.png"
                value={nomeArquivo}
                onChange={(event) => {
                  setNomeArquivo(event.target.value);
                  setErroConsulta("");
                }}
              />
            </div>

            <button
              type="submit"
              className="arquivo-button"
              disabled={!nomeArquivo.trim() || carregandoConsulta}
            >
              {carregandoConsulta
                ? "Consultando..."
                : "Consultar arquivo"}
            </button>

            {erroConsulta && (
              <p className="arquivo-mensagem erro">
                {erroConsulta}
              </p>
            )}

          </form>

          {/* RESULTADO */}
          {urlArquivo && (
            <div className="arquivo-resultado">

              <h3>Arquivo encontrado!</h3>

              <div className="arquivo-url">
                <a
                  href={urlArquivo}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {urlArquivo}
                </a>
              </div>

              <div className="arquivo-acoes">

                <a
                  href={urlArquivo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="arquivo-button arquivo-button-secundario"
                >
                  Abrir arquivo
                </a>

                <button
                  type="button"
                  onClick={copiarUrl}
                  className="arquivo-button arquivo-button-secundario"
                >
                  Copiar URL
                </button>

              </div>

              {mensagemCopia && (
                <p className="arquivo-mensagem sucesso">
                  {mensagemCopia}
                </p>
              )}

            </div>
          )}

        </section>

      </div>
    </main>
  );
}

export default Arquivos;
