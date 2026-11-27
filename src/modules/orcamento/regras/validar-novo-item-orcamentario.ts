import type { DadosNovoItemOrcamentario } from "@/types/DadosNovoItemOrcamentario";

// Erro da aplicação, sem status HTTP: a futura rota POST decidirá como responder ao usuário.
export class ErroValidacaoItemOrcamentario extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "ErroValidacaoItemOrcamentario";
  }
}

// unknown obriga a conferir o valor real recebido. Um tipo TypeScript não valida o JSON da requisição.
// Esta função não conhece React, Next, MySQL ou arquivos de configuração.
export function validarNovoItemOrcamentario(entrada: unknown): DadosNovoItemOrcamentario {
  if (typeof entrada !== "object" || entrada === null || Array.isArray(entrada)) {
    throw new ErroValidacaoItemOrcamentario("Informe os dados do item orçamentário.");
  }

  const dados = entrada as Record<string, unknown>;

  function lerTexto(campo: string, nome: string, limite: number): string {
    const valor = dados[campo];
    if (typeof valor !== "string" || valor.trim() === "") {
      throw new ErroValidacaoItemOrcamentario(`Informe ${nome}.`);
    }
    const texto = valor.trim(); // Remove espaços nas pontas, sem modificar a grafia do conteúdo.
    if ([...texto].length > limite) {
      throw new ErroValidacaoItemOrcamentario(`${nome} deve ter no máximo ${limite} caracteres.`);
    }
    return texto;
  }

  // O ID é uma identificação textual para o service; o repositório verifica se ela existe.
  // Isso permite usar tanto os IDs do MySQL quanto os IDs do repositório em memória.
  const orcamentoId = lerTexto("orcamentoId", "o orçamento", 100);
  // Limites compatíveis com os campos atuais. Não cortamos textos silenciosamente.
  const meta = lerTexto("meta", "a meta", 100);
  const atividade = lerTexto("atividade", "a atividade", 100);
  const descricao = lerTexto("descricao", "a descrição", 255);
  const setor = lerTexto("setor", "o setor", 100);
  const previstoReais = dados.previstoReais;

  // A entrada já deve conter número em reais, como 15000.45, e não o texto "15000,45".
  if (typeof previstoReais !== "number" || !Number.isFinite(previstoReais)) {
    throw new ErroValidacaoItemOrcamentario("Informe um valor previsto numérico válido.");
  }
  // Zero é aceito; valor previsto negativo não cabe na coluna UNSIGNED atual.
  // Isso não altera a regra que permite saldo disponível negativo após contratações.
  if (previstoReais < 0 || previstoReais > 9999999999.99) {
    throw new ErroValidacaoItemOrcamentario("O valor previsto deve estar entre 0 e 9.999.999.999,99 reais.");
  }
  if (Number(previstoReais.toFixed(2)) !== previstoReais) {
    throw new ErroValidacaoItemOrcamentario("O valor previsto deve ter no máximo duas casas decimais.");
  }

  // Devolve apenas os campos permitidos: id, contratado e pago não vêm do solicitante.
  return { orcamentoId, meta, atividade, descricao, setor, previstoReais };
}
