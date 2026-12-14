
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import axios from "axios";
import {
  uploadArquivo,
  consultarArquivo,
  listarArquivos,
  type ArquivoItem,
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
  const [arquivos, setArquivos] = useState<ArquivoItem[]>([]);
  const [pagina, setPagina] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(0);
  const [totalArquivos, setTotalArquivos] = useState(0);
  const [carregandoLista, setCarregandoLista] = useState(false);
  const [erroLista, setErroLista] = useState("");

  const carregarArquivos = useCallback(async (paginaAtual: number) => {
    try {
      setCarregandoLista(true);
      setErroLista("");
      const resposta = await listarArquivos(paginaAtual);
      setArquivos(resposta.content);
      setPagina(resposta.number);
      setTotalPaginas(resposta.totalPages);
      setTotalArquivos(resposta.totalElements);
    } catch (error) {
      console.error("Erro ao listar arquivos:", error);
      setErroLista("Não foi possível carregar a lista de arquivos.");
    } finally {
      setCarregandoLista(false);
    }
  }, []);

  useEffect(() => {
    void carregarArquivos(0);
  }, [carregarArquivos]);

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
      await carregarArquivos(pagina);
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

      <section className="arquivo-card arquivo-lista">
        <div className="arquivo-card-header">
          <div className="arquivo-icon lista-icon"><span>☷</span></div>
          <div>
            <h2>Arquivos armazenados</h2>
            <p>{totalArquivos} arquivo(s) encontrado(s)</p>
          </div>
        </div>

        {erroLista && <p className="arquivo-mensagem erro">{erroLista}</p>}
        {carregandoLista ? (
          <p className="lista-vazia">Carregando arquivos...</p>
        ) : arquivos.length === 0 ? (
          <p className="lista-vazia">Nenhum arquivo encontrado.</p>
        ) : (
          <ul className="arquivo-lista-itens">
            {arquivos.map((item) => (
              <li key={`${item.fileName}-${item.downloadUrl}`} className="arquivo-lista-item">
                <div className="arquivo-lista-info">
                  <strong>{item.fileName}</strong>
                  <small>
                    {[item.contentType, item.size != null ? `${(item.size / 1024).toFixed(1)} KB` : null,
                      item.lastModified ? new Date(item.lastModified).toLocaleString("pt-BR") : null]
                      .filter(Boolean).join(" · ") || "Metadados indisponíveis"}
                  </small>
                </div>
                <a className="arquivo-button arquivo-button-secundario arquivo-download"
                  href={item.downloadUrl} target="_blank" rel="noopener noreferrer" download>
                  Baixar
                </a>
              </li>
            ))}
          </ul>
        )}

        <nav className="arquivo-paginacao" aria-label="Paginação dos arquivos">
          <button type="button" className="arquivo-button arquivo-button-secundario"
            disabled={carregandoLista || pagina <= 0}
            onClick={() => void carregarArquivos(pagina - 1)}>Anterior</button>
          <span>{totalPaginas > 0 ? `Página ${pagina + 1} de ${totalPaginas}` : "Página 0 de 0"}</span>
          <button type="button" className="arquivo-button arquivo-button-secundario"
            disabled={carregandoLista || pagina + 1 >= totalPaginas}
            onClick={() => void carregarArquivos(pagina + 1)}>Próxima</button>
        </nav>
      </section>
    </main>
  );
}

export default Arquivos;
