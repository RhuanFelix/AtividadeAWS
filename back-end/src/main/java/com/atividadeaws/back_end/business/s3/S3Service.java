package com.atividadeaws.back_end.business.s3;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;

import java.io.IOException;
import java.io.InputStream;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class S3Service {

    private final AssumirFuncaoS3Service assumirFuncaoS3Service;
    private final String nomeBucket;

    public S3Service(AssumirFuncaoS3Service assumirFuncaoS3Service, @Value("${aws.s3.bucket-name}") String nomeBucket) {
        this.assumirFuncaoS3Service = assumirFuncaoS3Service;
        this.nomeBucket = nomeBucket;
    }

    public void fazerUploadArquivo(String chave, MultipartFile arquivo, String funcaoUsuario) throws IOException {
        String tipoConteudo = arquivo.getContentType() == null ? "application/octet-stream" : arquivo.getContentType();
        PutObjectRequest requisicao = PutObjectRequest.builder()
                .bucket(nomeBucket).key(chave).contentType(tipoConteudo).build();
        try (S3Client clienteS3 = assumirFuncaoS3Service.obterClienteS3ParaFuncao(funcaoUsuario);
             InputStream conteudo = arquivo.getInputStream()) {
            clienteS3.putObject(requisicao, RequestBody.fromInputStream(conteudo, arquivo.getSize()));
        }
    }

    public String gerarUrlDownloadPreAssinada(String chave, String funcaoUsuario) {
        return gerarUrlsDownloadPreAssinadas(List.of(chave), funcaoUsuario).get(chave);
    }

    public Map<String, String> gerarUrlsDownloadPreAssinadas(List<String> chaves, String funcaoUsuario) {
        if (chaves.isEmpty()) return Map.of();

        Map<String, String> urls = new LinkedHashMap<>();
        try (S3Presigner s3Presigner = assumirFuncaoS3Service.obterS3PresignerParaFuncao(funcaoUsuario)) {
            for (String chave : chaves) {
                GetObjectRequest requisicao = GetObjectRequest.builder()
                        .bucket(nomeBucket).key(chave).build();
                GetObjectPresignRequest presignRequest = GetObjectPresignRequest.builder()
                        .signatureDuration(Duration.ofMinutes(10))
                        .getObjectRequest(requisicao)
                        .build();
                urls.put(chave, s3Presigner.presignGetObject(presignRequest).url().toString());
            }
        }
        return urls;
    }
}
