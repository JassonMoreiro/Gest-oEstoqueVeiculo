package com.concessionaria.estoque.controller;

import com.concessionaria.estoque.entity.Modelo;
import com.concessionaria.estoque.repository.ModeloRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/modelos")
public class ModeloController {

	private final ModeloRepository modeloRepository;

	public ModeloController(ModeloRepository modeloRepository) {
		this.modeloRepository = modeloRepository;
	}

	@GetMapping
	public List<Modelo> listar(@RequestParam(required = false) Long marcaId) {
		if (marcaId == null) {
			return modeloRepository.findAll();
		}

		return modeloRepository.findByMarcaId(marcaId);
	}

	@GetMapping("/{id}")
	public ResponseEntity<Modelo> buscarPorId(@PathVariable Long id) {
		return modeloRepository.findById(id)
				.map(ResponseEntity::ok)
				.orElse(ResponseEntity.notFound().build());
	}

	@PostMapping
	public Modelo criar(@RequestBody Modelo modelo) {
		return modeloRepository.save(modelo);
	}

	@PutMapping("/{id}")
	public ResponseEntity<Modelo> atualizar(@PathVariable Long id, @RequestBody Modelo modeloAtualizado) {
		return modeloRepository.findById(id)
				.map(modelo -> {
					modelo.setNome(modeloAtualizado.getNome());
					modelo.setMarca(modeloAtualizado.getMarca());
					return ResponseEntity.ok(modeloRepository.save(modelo));
				})
				.orElse(ResponseEntity.notFound().build());
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deletar(@PathVariable Long id) {
		if (!modeloRepository.existsById(id)) {
			return ResponseEntity.notFound().build();
		}

		modeloRepository.deleteById(id);
		return ResponseEntity.noContent().build();
	}
}
