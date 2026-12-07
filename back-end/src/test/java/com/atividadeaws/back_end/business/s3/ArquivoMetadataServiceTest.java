package com.atividadeaws.back_end.business.s3;

import com.atividadeaws.back_end.infrastructure.entities.arquivo.Arquivo;
import com.atividadeaws.back_end.infrastructure.entities.usuario.Usuario;
import com.atividadeaws.back_end.infrastructure.enums.usuario.UserRole;
import com.atividadeaws.back_end.infrastructure.repositories.arquivo.ArquivoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ArquivoMetadataServiceTest {
    private final ArquivoRepository repository = mock(ArquivoRepository.class);
    private final S3Service s3Service = mock(S3Service.class);
    private final ArquivoMetadataService service = new ArquivoMetadataService(repository, s3Service);

    @BeforeEach
    void configurarBucket() {
        ReflectionTestUtils.setField(service, "nomeBucket", "bucket-teste");
    }

    @Test
    void uploadUsaChaveUnicaSalvaMetadadosEEnviaParaS3() throws Exception {
        Usuario admin = usuario();
        var arquivoEnviado = new MockMultipartFile("file", "relatorio.pdf", "application/pdf", new byte[]{1, 2, 3});

        String chave = service.enviar(arquivoEnviado, admin);

        assertTrue(chave.matches("[0-9a-f-]{36}"));
        verify(repository).saveAndFlush(any(Arquivo.class));
        verify(s3Service).fazerUploadArquivo(chave, arquivoEnviado, "ADMIN");
    }

    @Test
    void listaMetadadosComLinkPreAssinadoDaPagina() {
        Usuario remetente = usuario();
        Arquivo registro = new Arquivo("relatorio.pdf", "bucket-teste", "chave-1",
                "application/pdf", 3, remetente);
        PageRequest pageable = PageRequest.of(0, 20, Sort.by(Sort.Direction.DESC, "enviadoEm"));
        when(repository.findAll(pageable)).thenReturn(new PageImpl<>(List.of(registro), pageable, 1));
        when(s3Service.gerarUrlsDownloadPreAssinadas(anyList(), org.mockito.ArgumentMatchers.eq("USER")))
                .thenReturn(Map.of("chave-1", "https://s3.example/signed"));

        var resposta = service.listar(pageable, "USER");

        assertEquals(1, resposta.getTotalElements());
        assertEquals("relatorio.pdf", resposta.getContent().getFirst().nomeOriginal());
        assertEquals("https://s3.example/signed", resposta.getContent().getFirst().link());
        assertEquals("bucket-teste", resposta.getContent().getFirst().bucket());
        verify(s3Service).gerarUrlsDownloadPreAssinadas(List.of("chave-1"), "USER");
    }

    private Usuario usuario() {
        return new Usuario("Usuário teste", "teste@example.com", "senha", UserRole.ADMIN);
    }
}
