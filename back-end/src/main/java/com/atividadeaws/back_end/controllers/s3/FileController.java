package com.atividadeaws.back_end.controllers.s3;

import com.atividadeaws.back_end.business.s3.S3Service;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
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

    // Apenas usuários com a role ADM podem fazer upload
    @PostMapping("/upload")
    @PreAuthorize("hasRole('ADMIN')") // ou "hasAuthority('ROLE_ADM')"
    public ResponseEntity<String> upload(@RequestParam("file") MultipartFile file) throws IOException {
        String key = file.getOriginalFilename(); // Simplificação. O ideal é gerar um UUID.
        s3Service.uploadFile(key, file);
        return ResponseEntity.ok("Upload realizado com sucesso: " + key);
    }

    // Qualquer usuário autenticado (ADM ou padrão) pode solicitar o link de download
    @GetMapping("/download/{fileName}")
    public ResponseEntity<String> download(@PathVariable String fileName) {
        String url = s3Service.generatePresignedDownloadUrl(fileName);
        return ResponseEntity.ok(url);
    }
}