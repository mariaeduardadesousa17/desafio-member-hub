// A API manda eventDate como dia do calendário ("2026-12-05"). O JavaScript lê
// uma data sem hora como meia-noite UTC, então formatamos em UTC; no fuso do
// navegador, o Brasil (UTC-3) veria o dia anterior.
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
