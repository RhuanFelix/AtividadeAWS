package com.atividadeaws.back_end.controllers.s3;

import com.atividadeaws.back_end.business.s3.S3Service;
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
public class FileController {

    private final S3Service s3Service;

    public FileController(S3Service s3Service) {
        this.s3Service = s3Service;
    }

    @PostMapping("/upload")
    @PreAuthorize("hasRole('ADMIN')") // Garante que só ADM chegue aqui
    public ResponseEntity<String> upload(@RequestParam("file") MultipartFile file) throws IOException {
        String userRole = getCurrentUserRole(); // Método auxiliar para pegar a role
        String key = file.getOriginalFilename();
        s3Service.uploadFile(key, file, userRole);
        return ResponseEntity.ok("Upload realizado com sucesso: " + key);
    }

    @GetMapping("/download/{fileName}")
    public ResponseEntity<String> download(@PathVariable String fileName) {
        String userRole = getCurrentUserRole();
        String url = s3Service.generatePresignedDownloadUrl(fileName, userRole);
        return ResponseEntity.ok(url);
    }

    // Exemplo de como obter a role do usuário logado
    private String getCurrentUserRole() {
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