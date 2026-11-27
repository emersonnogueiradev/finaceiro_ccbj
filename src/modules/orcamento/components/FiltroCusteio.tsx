import FiltroSelecao from "./FiltroSelecao";

interface FiltroCusteioProps {
  descricoes: string[];
  valor: string;
  aoSelecionar: (valor: string) => void;
}

export default function FiltroCusteio(props: FiltroCusteioProps) {
  return (
    <FiltroSelecao
      titulo="Item de custeio"
      opcaoTodos="Todos os itens"
      opcoes={props.descricoes}
      valor={props.valor}
      aoSelecionar={props.aoSelecionar}
    />
  );
}
