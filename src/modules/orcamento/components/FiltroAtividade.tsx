import FiltroSelecao from "./FiltroSelecao";

interface FiltroAtividadeProps {
  atividades: string[];
  valor: string;
  aoSelecionar: (valor: string) => void;
}

export default function FiltroAtividade(props: FiltroAtividadeProps) {
  return (
    <FiltroSelecao
      titulo="Atividade"
      opcaoTodos="Todas as atividades"
      opcoes={props.atividades}
      valor={props.valor}
      aoSelecionar={props.aoSelecionar}
    />
  );
}
