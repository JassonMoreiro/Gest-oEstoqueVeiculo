const API_URL = "/veiculos";

const form = document.getElementById("vehicleForm");
const filterForm = document.getElementById("filterForm");
const tableBody = document.getElementById("vehicleTableBody");
const message = document.getElementById("message");
const totalVeiculos = document.getElementById("totalVeiculos");
const formTitle = document.getElementById("formTitle");
const saveButton = document.getElementById("saveButton");
const cancelEditButton = document.getElementById("cancelEditButton");
const clearFiltersButton = document.getElementById("clearFiltersButton");

const fields = {
	id: document.getElementById("vehicleId"),
	modelo: document.getElementById("modelo"),
	marca: document.getElementById("marca"),
	ano: document.getElementById("ano"),
	cor: document.getElementById("cor"),
	preco: document.getElementById("preco"),
	quilometragem: document.getElementById("quilometragem"),
	status: document.getElementById("status")
};

const filters = {
	marca: document.getElementById("filterMarca"),
	modelo: document.getElementById("filterModelo"),
	ano: document.getElementById("filterAno"),
	status: document.getElementById("filterStatus"),
	precoMin: document.getElementById("filterPrecoMin"),
	precoMax: document.getElementById("filterPrecoMax")
};

let veiculosAtuais = [];

document.addEventListener("DOMContentLoaded", () => {
	carregarVeiculos();
});

form.addEventListener("submit", async (event) => {
	event.preventDefault();

	const veiculo = lerVeiculoDoFormulario();
	const id = fields.id.value;
	const editando = Boolean(id);

	try {
		const resposta = await fetch(editando ? `${API_URL}/${id}` : API_URL, {
			method: editando ? "PUT" : "POST",
			headers: {
				"Content-Type": "application/json"
			},
			body: JSON.stringify(veiculo)
		});

		if (!resposta.ok) {
			throw new Error("Nao foi possivel salvar o veiculo.");
		}

		limparFormulario();
		mostrarMensagem(editando ? "Veiculo atualizado com sucesso." : "Veiculo cadastrado com sucesso.");
		await carregarVeiculos();
	} catch (error) {
		mostrarMensagem(error.message, true);
	}
});

filterForm.addEventListener("submit", async (event) => {
	event.preventDefault();
	await carregarVeiculos();
});

clearFiltersButton.addEventListener("click", async () => {
	filterForm.reset();
	await carregarVeiculos();
});

cancelEditButton.addEventListener("click", () => {
	limparFormulario();
});

function lerVeiculoDoFormulario() {
	return {
		modelo: fields.modelo.value.trim(),
		marca: fields.marca.value.trim(),
		ano: Number(fields.ano.value),
		cor: fields.cor.value.trim(),
		preco: Number(fields.preco.value),
		quilometragem: Number(fields.quilometragem.value),
		status: fields.status.value
	};
}

async function carregarVeiculos() {
	try {
		const url = montarUrlComFiltros();
		const resposta = await fetch(url);

		if (!resposta.ok) {
			throw new Error("Nao foi possivel carregar os veiculos.");
		}

		veiculosAtuais = await resposta.json();
		renderizarTabela(veiculosAtuais);
		totalVeiculos.textContent = veiculosAtuais.length;
	} catch (error) {
		tableBody.innerHTML = `<tr><td colspan="9" class="empty-state">${error.message}</td></tr>`;
		totalVeiculos.textContent = "0";
		mostrarMensagem(error.message, true);
	}
}

function montarUrlComFiltros() {
	const params = new URLSearchParams();

	Object.entries(filters).forEach(([nome, elemento]) => {
		const valor = elemento.value.trim();
		if (valor) {
			params.append(nome, valor);
		}
	});

	const query = params.toString();
	return query ? `${API_URL}?${query}` : API_URL;
}

function renderizarTabela(veiculos) {
	if (!veiculos.length) {
		tableBody.innerHTML = '<tr><td colspan="9" class="empty-state">Nenhum veiculo encontrado.</td></tr>';
		return;
	}

	tableBody.innerHTML = veiculos.map((veiculo) => `
		<tr>
			<td>${veiculo.id}</td>
			<td>${escapeHtml(veiculo.marca)}</td>
			<td>${escapeHtml(veiculo.modelo)}</td>
			<td>${veiculo.ano}</td>
			<td>${escapeHtml(veiculo.cor)}</td>
			<td>${formatarMoeda(veiculo.preco)}</td>
			<td>${formatarNumero(veiculo.quilometragem)}</td>
			<td><span class="${classeStatus(veiculo.status)}">${escapeHtml(veiculo.status)}</span></td>
			<td>
				<div class="actions">
					<button class="action-button" type="button" onclick="editarVeiculo(${veiculo.id})">Editar</button>
					<button class="action-button delete-button" type="button" onclick="excluirVeiculo(${veiculo.id})">Excluir</button>
				</div>
			</td>
		</tr>
	`).join("");
}

function editarVeiculo(id) {
	const veiculo = veiculosAtuais.find((item) => item.id === id);

	if (!veiculo) {
		mostrarMensagem("Veiculo nao encontrado na lista atual.", true);
		return;
	}

	fields.id.value = veiculo.id;
	fields.modelo.value = veiculo.modelo ?? "";
	fields.marca.value = veiculo.marca ?? "";
	fields.ano.value = veiculo.ano ?? "";
	fields.cor.value = veiculo.cor ?? "";
	fields.preco.value = veiculo.preco ?? "";
	fields.quilometragem.value = veiculo.quilometragem ?? "";
	fields.status.value = veiculo.status ?? "Disponivel";

	formTitle.textContent = "Editar veiculo";
	saveButton.textContent = "Atualizar veiculo";
	cancelEditButton.classList.remove("hidden");
	window.scrollTo({ top: 0, behavior: "smooth" });
}

async function excluirVeiculo(id) {
	const confirmou = window.confirm("Deseja remover este veiculo?");

	if (!confirmou) {
		return;
	}

	try {
		const resposta = await fetch(`${API_URL}/${id}`, {
			method: "DELETE"
		});

		if (!resposta.ok) {
			throw new Error("Nao foi possivel excluir o veiculo.");
		}

		mostrarMensagem("Veiculo removido com sucesso.");
		await carregarVeiculos();
	} catch (error) {
		mostrarMensagem(error.message, true);
	}
}

function limparFormulario() {
	form.reset();
	fields.id.value = "";
	fields.status.value = "Disponivel";
	formTitle.textContent = "Cadastrar veiculo";
	saveButton.textContent = "Salvar veiculo";
	cancelEditButton.classList.add("hidden");
}

function mostrarMensagem(texto, erro = false) {
	message.textContent = texto;
	message.classList.toggle("error", erro);

	window.clearTimeout(mostrarMensagem.timeout);
	mostrarMensagem.timeout = window.setTimeout(() => {
		message.textContent = "";
		message.classList.remove("error");
	}, 3500);
}

function formatarMoeda(valor) {
	return Number(valor ?? 0).toLocaleString("pt-BR", {
		style: "currency",
		currency: "BRL"
	});
}

function formatarNumero(valor) {
	return Number(valor ?? 0).toLocaleString("pt-BR");
}

function classeStatus(status) {
	const normalizado = removerAcentos(String(status ?? "").toLowerCase());

	if (normalizado.includes("vendido")) {
		return "status vendido";
	}

	if (normalizado.includes("descontinuado")) {
		return "status descontinuado";
	}

	return "status";
}

function removerAcentos(texto) {
	return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function escapeHtml(valor) {
	return String(valor ?? "")
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#039;");
}
