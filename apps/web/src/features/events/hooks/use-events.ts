"use client";

import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "@/lib/utils";
import { listEvents } from "../services/events.service";
import type { EventFilters, EventItem } from "../types/event.types";

interface UseEventsReturn {
  events: EventItem[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useEvents(filters: EventFilters): UseEventsReturn {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { search, city } = filters;

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await listEvents({ search, city });
      setEvents(data);
    } catch (err) {
      setError(getErrorMessage(err, "Erro ao carregar eventos"));
    } finally {
      setIsLoading(false);
    }
  }, [search, city]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { events, isLoading, error, refresh };
}
