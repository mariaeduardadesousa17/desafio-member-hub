import { Injectable } from '@nestjs/common'
import { Event } from '@/domain/enterprise/entities/event'
import {
  EventsRepository,
  FindManyEventsParams,
} from '@/domain/application/repositories/events-repository'

@Injectable()
export class InMemoryEventsRepository implements EventsRepository {
  public items: Event[] = []

  async findById(id: string): Promise<Event | null> {
    return this.items.find((event) => event.id.toString() === id) ?? null
  }

  async findMany({ search, city }: FindManyEventsParams): Promise<Event[]> {
    const term = search?.trim().toLowerCase()
    const cityName = city?.trim().toLowerCase()

    return this.items
      .filter((event) => !term || event.title.toLowerCase().includes(term))
      .filter((event) => !cityName || event.city.toLowerCase().includes(cityName))
      .sort((a, b) => a.eventDate.getTime() - b.eventDate.getTime())
  }

  async findCities(): Promise<string[]> {
    const cities = new Set(this.items.map((event) => event.city))

    return [...cities].sort((a, b) => a.localeCompare(b, 'pt-BR'))
  }
}
