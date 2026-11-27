import FiltroSelecao from "./FiltroSelecao";

interface FiltroMetaProps {
  metas: string[];
  valor: string;
  aoSelecionar: (valor: string) => void;
}

export default function FiltroMeta(props: FiltroMetaProps) {
  return (
    <FiltroSelecao
      titulo="Meta"
      opcaoTodos="Todas as metas"
      opcoes={props.metas}
      valor={props.valor}
      aoSelecionar={props.aoSelecionar}
    />
  );
}
