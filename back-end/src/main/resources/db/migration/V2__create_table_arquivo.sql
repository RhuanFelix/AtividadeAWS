CREATE TABLE arquivo (
    id BIGSERIAL PRIMARY KEY,
    nome_original VARCHAR NOT NULL,
    bucket VARCHAR NOT NULL,
    chave_s3 VARCHAR NOT NULL UNIQUE,
    tipo_conteudo VARCHAR NOT NULL,
    tamanho BIGINT NOT NULL,
    enviado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    usuario_id BIGINT NOT NULL REFERENCES usuario(id)
);

CREATE INDEX idx_arquivo_enviado_em ON arquivo(enviado_em DESC);
CREATE INDEX idx_arquivo_usuario_id ON arquivo(usuario_id);
