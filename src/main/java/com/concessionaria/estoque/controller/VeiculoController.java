package com.concessionaria.estoque.controller;

import com.concessionaria.estoque.entity.Veiculo;
import com.concessionaria.estoque.repository.VeiculoRepository;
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

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/veiculos")
public class VeiculoController {

	private final VeiculoRepository veiculoRepository;

	public VeiculoController(VeiculoRepository veiculoRepository) {
		this.veiculoRepository = veiculoRepository;
	}

	@GetMapping
	public List<Veiculo> listar(
			@RequestParam(required = false) String marca,
			@RequestParam(required = false) String modelo,
			@RequestParam(required = false) Integer ano,
			@RequestParam(required = false) String status,
			@RequestParam(required = false) BigDecimal precoMin,
			@RequestParam(required = false) BigDecimal precoMax
	) {
		return veiculoRepository.filtrar(marca, modelo, ano, status, precoMin, precoMax);
	}

	@GetMapping("/{id}")
	public ResponseEntity<Veiculo> buscarPorId(@PathVariable Long id) {
		return veiculoRepository.findById(id)
				.map(ResponseEntity::ok)
				.orElse(ResponseEntity.notFound().build());
	}

	@PostMapping
	public Veiculo criar(@RequestBody Veiculo veiculo) {
		return veiculoRepository.save(veiculo);
	}

	@PutMapping("/{id}")
	public ResponseEntity<Veiculo> atualizar(@PathVariable Long id, @RequestBody Veiculo veiculoAtualizado) {
		return veiculoRepository.findById(id)
				.map(veiculo -> {
					veiculo.setModelo(veiculoAtualizado.getModelo());
					veiculo.setMarca(veiculoAtualizado.getMarca());
					veiculo.setAno(veiculoAtualizado.getAno());
					veiculo.setCor(veiculoAtualizado.getCor());
					veiculo.setPreco(veiculoAtualizado.getPreco());
					veiculo.setQuilometragem(veiculoAtualizado.getQuilometragem());
					veiculo.setStatus(veiculoAtualizado.getStatus());
					return ResponseEntity.ok(veiculoRepository.save(veiculo));
				})
				.orElse(ResponseEntity.notFound().build());
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deletar(@PathVariable Long id) {
		if (!veiculoRepository.existsById(id)) {
			return ResponseEntity.notFound().build();
		}

		veiculoRepository.deleteById(id);
		return ResponseEntity.noContent().build();
	}
}
