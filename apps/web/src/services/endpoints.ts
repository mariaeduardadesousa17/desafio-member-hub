export const EVENTS = {
  LIST: "/events",
  CITIES: "/events/cities",
  GET: (id: string) => `/events/${id}`,
  RESERVE: (id: string) => `/events/${id}/reservations`,
} as const;
