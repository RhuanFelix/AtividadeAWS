package com.atividadeaws.back_end.infrastructure.dtos.s3;

import java.time.LocalDateTime;

public record ArquivoMetadadosResponse(
        Long id,
        String nomeOriginal,
        String bucket,
        String chaveS3,
        String tipoConteudo,
        long tamanho,
        LocalDateTime enviadoEm,
        String enviadoPor,
        String link
) {
}
