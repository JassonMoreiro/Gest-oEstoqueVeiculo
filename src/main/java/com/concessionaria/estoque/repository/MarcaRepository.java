package com.concessionaria.estoque.repository;

import com.concessionaria.estoque.entity.Marca;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MarcaRepository extends JpaRepository<Marca, Long> {
}
