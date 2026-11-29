"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCities } from "../hooks/use-cities";
import { useEvents } from "../hooks/use-events";
import { EventCard } from "./event-card";

const fieldClass =
  "w-full rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-2.5 outline-none focus:border-violet-500";

export function EventsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // A cidade fica na URL (?cidade=) para sobreviver ao recarregar a página
  const city = searchParams.get("cidade") ?? "";
  const [search, setSearch] = useState("");

  const { cities } = useCities();
  const { events, isLoading, error } = useEvents({ search, city });

  function handleCityChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set("cidade", value);
    else params.delete("cidade");

    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-3xl font-semibold">Eventos</h1>
        <p className="text-neutral-400">Encontros da comunidade Enjoy.</p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar evento pelo nome"
          className={`${fieldClass} sm:max-w-sm`}
        />
        <select
          value={city}
          onChange={(e) => handleCityChange(e.target.value)}
          aria-label="Filtrar por cidade"
          className={`${fieldClass} sm:max-w-56`}
        >
          <option value="">Todas as cidades</option>
          {cities.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <p className="text-neutral-400">Carregando eventos...</p>
      ) : error ? (
        <p className="rounded-xl border border-red-900 bg-red-950/40 px-4 py-3 text-red-300">
          {error}
        </p>
      ) : events.length === 0 ? (
        <p className="text-neutral-400">{emptyMessage(search, city)}</p>
      ) : (
        <div className="grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}

function emptyMessage(search: string, city: string): string {
  const term = search.trim();
  if (term && city) return `Nenhum evento em ${city} com "${term}" no nome.`;
  if (city) return `Nenhum evento em ${city} por enquanto.`;
  if (term) return `Nenhum evento com "${term}" no nome.`;
  return "Nenhum evento encontrado.";
}
