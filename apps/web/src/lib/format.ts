// eventDate é um dia do calendário (sem hora), gravado como meia-noite UTC.
// Formatar em UTC evita que fusos atrás de UTC (ex.: Brasil) mostrem o dia anterior.
export function formatEventDate(date: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(date));
}

export function formatSeats(availableSeats: number): string {
  if (availableSeats <= 0) return "Esgotado";
  if (availableSeats === 1) return "1 vaga";
  return `${availableSeats} vagas`;
}
