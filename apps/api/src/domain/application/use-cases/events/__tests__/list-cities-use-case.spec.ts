import { describe, it, expect, beforeEach } from 'vitest'
import { ListCitiesUseCase } from '../list-cities-use-case'
import { InMemoryEventsRepository } from '@/infra/database/in-memory/in-memory-events-repository'
import { Event } from '@/domain/enterprise/entities/event'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'

let eventsRepository: InMemoryEventsRepository
let sut: ListCitiesUseCase

function makeEvent(id: string, city: string) {
  return Event.create(
    {
      title: 'Evento',
      description: 'Descrição',
      city,
      location: 'Sede',
      eventDate: new Date('2026-12-05'),
      startTime: '19:00',
      capacity: 10,
    },
    new UniqueEntityID(id),
  )
}

describe('ListCitiesUseCase', () => {
  beforeEach(() => {
    eventsRepository = new InMemoryEventsRepository()
    sut = new ListCitiesUseCase(eventsRepository)
  })

  it('lista as cidades que têm eventos, sem repetir e em ordem alfabética', async () => {
    eventsRepository.items.push(
      makeEvent('event-1', 'Vila Velha'),
      makeEvent('event-2', 'São Paulo'),
      makeEvent('event-3', 'Vila Velha'),
      makeEvent('event-4', 'Belo Horizonte'),
    )

    const result = await sut.execute()

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.cities).toEqual([
        'Belo Horizonte',
        'São Paulo',
        'Vila Velha',
      ])
    }
  })

  it('devolve lista vazia quando não há eventos', async () => {
    const result = await sut.execute()

    expect(result.isRight()).toBe(true)
    if (result.isRight()) expect(result.value.cities).toEqual([])
  })
})
