package com.atividadeaws.back_end.controllers.s3;

import com.atividadeaws.back_end.business.s3.S3Service;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;

@RestController
@RequestMapping("/files")
@RequiredArgsConstructor
public class ArquivoController {
    private final S3Service s3Service;

    @PostMapping("/upload")
    @PreAuthorize("hasRole('ADMIN')") // Garante que só ADM chegue aqui
    public ResponseEntity<String> upload(@RequestParam("file") MultipartFile arquivo) throws IOException {
        String regraUsuario = obterFuncaoUsuarioLogado(); // Método auxiliar para pegar a role
        String chave = arquivo.getOriginalFilename();
        s3Service.fazerUploadArquivo(chave, arquivo, regraUsuario);
        return ResponseEntity.ok("Upload realizado com sucesso: " + chave);
    }

    @GetMapping("/download/{nomeArquivo}")
    public ResponseEntity<String> download(@PathVariable String nomeArquivo) {
        String regraUsuario = obterFuncaoUsuarioLogado();
        String url = s3Service.gerarUrlDownloadPreAssinada(nomeArquivo, regraUsuario);
        return ResponseEntity.ok(url);
    }

    // Exemplo de como obter a role do usuário logado
    private String obterFuncaoUsuarioLogado() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getAuthorities() != null) {
            return authentication.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .filter(auth -> auth.startsWith("ROLE_"))
                    .map(auth -> auth.substring(5)) // Remove o prefixo "ROLE_"
                    .findFirst()
                    .orElse("USER");
        }
        return "USER";
    }
}