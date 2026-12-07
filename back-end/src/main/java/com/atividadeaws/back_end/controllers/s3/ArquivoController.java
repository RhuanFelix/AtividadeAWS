package com.atividadeaws.back_end.controllers.s3;

import com.atividadeaws.back_end.business.s3.S3Service;
import com.atividadeaws.back_end.business.s3.ArquivoMetadataService;
import com.atividadeaws.back_end.infrastructure.dtos.s3.ArquivoMetadadosResponse;
import com.atividadeaws.back_end.infrastructure.dtos.s3.ArquivoResponse;
import com.atividadeaws.back_end.infrastructure.entities.usuario.Usuario;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;

@RestController
@RequestMapping("/files")
@RequiredArgsConstructor
public class ArquivoController {
    private final S3Service s3Service;
    private final ArquivoMetadataService arquivoMetadataService;

    @PostMapping("/upload")
    @PreAuthorize("hasRole('ADMIN')") // Garante que só ADM chegue aqui
    public ResponseEntity<ArquivoResponse> upload(@RequestParam("file") MultipartFile arquivo,
                                                  @AuthenticationPrincipal Usuario usuario) throws IOException {
        String chave = arquivoMetadataService.enviar(arquivo, usuario);
        var resposta = new ArquivoResponse("Upload realizado com sucesso: " + chave);
        return ResponseEntity.status(HttpStatus.CREATED).body(resposta);
    }

    @GetMapping
    public ResponseEntity<Page<ArquivoMetadadosResponse>> listarMetadados(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal Usuario usuario) {
        int paginaSegura = Math.max(page, 0);
        int tamanhoSeguro = Math.max(1, Math.min(size, 100));
        PageRequest paginacao = PageRequest.of(paginaSegura, tamanhoSeguro,
                Sort.by(Sort.Direction.DESC, "enviadoEm"));
        return ResponseEntity.ok(arquivoMetadataService.listar(paginacao, usuario.getRegra().name()));
    }

    @GetMapping("/download/{nomeArquivo}")
    public ResponseEntity<ArquivoResponse> download(@PathVariable String nomeArquivo,
                                           @AuthenticationPrincipal Usuario usuario) {
        // Endpoint legado: o parâmetro representa a chave do objeto no S3.
        String url = s3Service.gerarUrlDownloadPreAssinada(nomeArquivo, usuario.getRegra().name());
        var resposta = new ArquivoResponse(url);
        return ResponseEntity.ok(resposta);
    }
}
