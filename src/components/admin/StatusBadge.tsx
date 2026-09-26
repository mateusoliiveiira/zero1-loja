const LABEL: Record<string, string> = {
  PENDENTE: "Pendente",
  CONFIRMADO: "Confirmado",
  EM_PREPARACAO: "Em preparação",
  PRONTO: "Pronto",
  CONCLUIDO: "Concluído",
  CANCELADO: "Cancelado",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`admin-status admin-status-${status.toLowerCase()}`}>
      {LABEL[status] ?? status}
    </span>
  );
}
