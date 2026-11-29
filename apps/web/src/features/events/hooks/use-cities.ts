"use client";

import { useEffect, useState } from "react";
import { listCities } from "../services/events.service";

interface UseCitiesReturn {
  cities: string[];
}

// Se a lista de cidades falhar, o seletor fica só com "Todas as cidades"
// e a lista de eventos continua funcionando.
export function useCities(): UseCitiesReturn {
  const [cities, setCities] = useState<string[]>([]);

  useEffect(() => {
    listCities()
      .then(setCities)
      .catch(() => setCities([]));
  }, []);

  return { cities };
}
