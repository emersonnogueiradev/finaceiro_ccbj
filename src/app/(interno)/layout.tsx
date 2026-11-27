import type { ReactNode } from "react";
import EstruturaInterna from "@/modules/template/components/EstruturaInterna";

export default function LayoutInterno({ children }: { children: ReactNode }) {
  return <EstruturaInterna>{children}</EstruturaInterna>;
}
