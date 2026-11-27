import assert from "node:assert/strict";
import { test } from "node:test";
import { validarNovoItemOrcamentario, ErroValidacaoItemOrcamentario } from "../src/modules/orcamento/regras/validar-novo-item-orcamentario";
import { InserirItemOrcamentarioService } from "../src/modules/orcamento/services/InserirItemOrcamentarioService";
import type { RepositorioItemOrcamentario } from "../src/modules/orcamento/repositories/RepositorioItemOrcamentario";
import type { DadosNovoItemOrcamentario } from "../src/types/DadosNovoItemOrcamentario";

// Exemplos fictícios: os testes não se conectam ao banco nem carregam credenciais.
const entrada: DadosNovoItemOrcamentario = {
  orcamentoId: "teste-1", meta: "META 1", atividade: "atividade 1.1",
  descricao: "Material d'arte", setor: "AÇÃO CULTURAL", previstoReais: 15000.45,
};

test("preserva acentos e apóstrofos, remove espaços externos e ignora campos que não pertencem à entrada", () => {
  const validado = validarNovoItemOrcamentario({ ...entrada, setor: "  AÇÃO CULTURAL  ", id: "indevido", contratadoReais: 999 });
  assert.deepEqual(validado, entrada);
});

test("aceita zero e o limite atual de DECIMAL(12,2)", () => {
  for (const valor of [0, 0.01, 9999999999.99]) {
    assert.equal(validarNovoItemOrcamentario({ ...entrada, previstoReais: valor }).previstoReais, valor);
  }
});

test("rejeita objetos ausentes, campos vazios, tipos errados, excesso de texto e valores monetários inválidos", () => {
  const invalidos: unknown[] = [null, [], "texto", {},
    { ...entrada, orcamentoId: " " },
    { ...entrada, meta: 1 },
    { ...entrada, atividade: " " },
    { ...entrada, descricao: "a".repeat(256) },
    { ...entrada, setor: "a".repeat(101) },
    ...[-1, NaN, Infinity, 1.005, 10000000000, "15000,45"].map(previstoReais => ({ ...entrada, previstoReais })),
  ];
  for (const valor of invalidos) {
    assert.throws(() => validarNovoItemOrcamentario(valor), ErroValidacaoItemOrcamentario);
  }
});

function criarRepositorio(existe: boolean) {
  const chamadas: string[] = [];
  let recebido: DadosNovoItemOrcamentario | undefined;
  const painel = { id: "teste-1", financiamento: "Financiamento fictício", periodo: "Ano 1" };
  const salvo = {
    id: "gerado-pelo-repositorio", financiamento: painel.financiamento, periodo: painel.periodo,
    meta: entrada.meta, atividade: entrada.atividade, descricao: entrada.descricao,
    setor: entrada.setor, previstoReais: entrada.previstoReais, contratadoReais: 0, pagoReais: 0,
  };
  const repositorio: RepositorioItemOrcamentario = {
    async listarPorOrcamento() { throw new Error("Não deveria listar itens no cadastro."); },
    async listarOrcamentos() { throw new Error("Não deveria listar todos os orçamentos."); },
    async buscarOrcamentoPorId(id) {
      chamadas.push("buscar");
      assert.equal(id, entrada.orcamentoId);
      return existe ? painel : null;
    },
    async inserirItemOrcamentario(item) {
      chamadas.push("inserir"); recebido = item; return salvo;
    },
  };
  return { repositorio, chamadas, salvo, recebido: () => recebido };
}

test("service não acessa o repositório quando os dados são inválidos", async () => {
  const teste = criarRepositorio(true);
  await assert.rejects(new InserirItemOrcamentarioService(teste.repositorio).executar({ ...entrada, previstoReais: -1 }), ErroValidacaoItemOrcamentario);
  assert.deepEqual(teste.chamadas, []);
});

test("service não insere quando o orçamento não existe", async () => {
  const teste = criarRepositorio(false);
  await assert.rejects(new InserirItemOrcamentarioService(teste.repositorio).executar(entrada), /Orçamento não encontrado/);
  assert.deepEqual(teste.chamadas, ["buscar"]);
});

test("service verifica o orçamento, insere dados preparados e devolve o item salvo", async () => {
  const teste = criarRepositorio(true);
  const resultado = await new InserirItemOrcamentarioService(teste.repositorio).executar({ ...entrada, meta: "  META 1  " });
  assert.deepEqual(teste.chamadas, ["buscar", "inserir"]);
  assert.deepEqual(teste.recebido(), entrada);
  assert.equal(resultado, teste.salvo);
});
