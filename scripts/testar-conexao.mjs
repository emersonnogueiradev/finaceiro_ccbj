import { conexaoBanco } from "../src/lib/conexao_banco.ts";

try {
  const [resultado] = await conexaoBanco.query("SELECT 1 AS conexao_ok");
  console.log("Conexão com o banco realizada com sucesso.");
  console.table(resultado);
} catch (erro) {
  console.error("Não foi possível concluir o teste. Código:", erro.code ?? "DESCONHECIDO");
  process.exitCode = 1;
} finally {
  // Encerra o pool para o script terminar após o teste.
  await conexaoBanco.end();
}
