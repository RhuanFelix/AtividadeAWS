package com.atividadeaws.back_end.business.s3;

import com.atividadeaws.back_end.infrastructure.dtos.s3.ArquivoMetadadosResponse;
import com.atividadeaws.back_end.infrastructure.entities.arquivo.Arquivo;
import com.atividadeaws.back_end.infrastructure.entities.usuario.Usuario;
import com.atividadeaws.back_end.infrastructure.repositories.arquivo.ArquivoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ArquivoMetadataService {
    private final ArquivoRepository arquivoRepository;
    private final S3Service s3Service;

    @Value("${aws.s3.bucket-name}")
    private String nomeBucket;

    @Transactional(rollbackFor = IOException.class)
    public String enviar(MultipartFile arquivo, Usuario usuario) throws IOException {
        String nomeOriginal = arquivo.getOriginalFilename();
        if (nomeOriginal == null || nomeOriginal.isBlank()) nomeOriginal = "arquivo";
        String tipoConteudo = arquivo.getContentType() == null
                ? "application/octet-stream" : arquivo.getContentType();
        String chaveS3 = UUID.randomUUID().toString();

        Arquivo registro = new Arquivo(nomeOriginal, nomeBucket, chaveS3,
                tipoConteudo, arquivo.getSize(), usuario);
        arquivoRepository.saveAndFlush(registro);
        s3Service.fazerUploadArquivo(chaveS3, arquivo, usuario.getRegra().name());
        return chaveS3;
    }

    @Transactional(readOnly = true)
    public Page<ArquivoMetadadosResponse> listar(Pageable pageable, String funcaoUsuario) {
        Page<Arquivo> arquivos = arquivoRepository.findAll(pageable);
        List<String> chaves = arquivos.getContent().stream().map(Arquivo::getChaveS3).toList();
        var links = s3Service.gerarUrlsDownloadPreAssinadas(chaves, funcaoUsuario);

        return arquivos.map(arquivo -> new ArquivoMetadadosResponse(
                arquivo.getId(),
                arquivo.getNomeOriginal(),
                arquivo.getBucket(),
                arquivo.getChaveS3(),
                arquivo.getTipoConteudo(),
                arquivo.getTamanho(),
                arquivo.getEnviadoEm(),
                arquivo.getUsuario().getEmail(),
                links.get(arquivo.getChaveS3())
        ));
    }
}
