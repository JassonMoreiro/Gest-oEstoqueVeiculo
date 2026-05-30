package com.concessionaria.estoque.controller;

import com.concessionaria.estoque.entity.Marca;
import com.concessionaria.estoque.repository.MarcaRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/marcas")
public class MarcaController {

	private final MarcaRepository marcaRepository;

	public MarcaController(MarcaRepository marcaRepository) {
		this.marcaRepository = marcaRepository;
	}

	@GetMapping
	public List<Marca> listar() {
		return marcaRepository.findAll();
	}

	@GetMapping("/{id}")
	public ResponseEntity<Marca> buscarPorId(@PathVariable Long id) {
		return marcaRepository.findById(id)
				.map(ResponseEntity::ok)
				.orElse(ResponseEntity.notFound().build());
	}

	@PostMapping
	public Marca criar(@RequestBody Marca marca) {
		return marcaRepository.save(marca);
	}

	@PutMapping("/{id}")
	public ResponseEntity<Marca> atualizar(@PathVariable Long id, @RequestBody Marca marcaAtualizada) {
		return marcaRepository.findById(id)
				.map(marca -> {
					marca.setNome(marcaAtualizada.getNome());
					return ResponseEntity.ok(marcaRepository.save(marca));
				})
				.orElse(ResponseEntity.notFound().build());
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deletar(@PathVariable Long id) {
		if (!marcaRepository.existsById(id)) {
			return ResponseEntity.notFound().build();
		}

		marcaRepository.deleteById(id);
		return ResponseEntity.noContent().build();
	}
}
