package com.atividadeaws.back_end.infrastructure.repositories.arquivo;

import com.atividadeaws.back_end.infrastructure.entities.arquivo.Arquivo;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;

public interface ArquivoRepository extends JpaRepository<Arquivo, Long> {
    @Override
    @EntityGraph(attributePaths = "usuario")
    Page<Arquivo> findAll(Pageable pageable);
}
