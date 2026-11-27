export function calcularSaldoDisponivel(
  previstoReais: number,
  contratadoReais: number
): number {
  return Number((previstoReais - contratadoReais).toFixed(2));
}
