package com.atividadeaws.back_end.infrastructure.entities.arquivo;

import com.atividadeaws.back_end.infrastructure.entities.usuario.Usuario;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "arquivo")
@Getter
@Setter
@NoArgsConstructor
public class Arquivo {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "nome_original", nullable = false)
    private String nomeOriginal;

    @Column(nullable = false)
    private String bucket;

    @Column(name = "chave_s3", nullable = false, unique = true)
    private String chaveS3;

    @Column(name = "tipo_conteudo", nullable = false)
    private String tipoConteudo;

    @Column(nullable = false)
    private long tamanho;

    @Column(name = "enviado_em", nullable = false, updatable = false)
    private LocalDateTime enviadoEm = LocalDateTime.now();

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    public Arquivo(String nomeOriginal, String bucket, String chaveS3, String tipoConteudo,
                   long tamanho, Usuario usuario) {
        this.nomeOriginal = nomeOriginal;
        this.bucket = bucket;
        this.chaveS3 = chaveS3;
        this.tipoConteudo = tipoConteudo;
        this.tamanho = tamanho;
        this.usuario = usuario;
    }
}
