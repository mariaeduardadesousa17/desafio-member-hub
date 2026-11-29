import { Event } from '@/domain/enterprise/entities/event'

export class EventPresenter {
  static toHTTP(event: Event, reservedCount: number) {
    return {
      id: event.id.toString(),
      title: event.title,
      description: event.description,
      city: event.city,
      location: event.location,
      // eventDate é um dia do calendário: vai como 'YYYY-MM-DD', sem hora nem fuso,
      // para nenhum cliente converter para o fuso local e mostrar o dia anterior
      eventDate: event.eventDate.toISOString().slice(0, 10),
      startTime: event.startTime,
      capacity: event.capacity,
      reservedCount,
      availableSeats: event.capacity - reservedCount,
    }
  }
}
