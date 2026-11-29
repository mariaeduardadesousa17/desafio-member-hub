import { describe, it, expect, beforeEach } from 'vitest'
import { ListEventsUseCase } from '../list-events-use-case'
import { InMemoryEventsRepository } from '@/infra/database/in-memory/in-memory-events-repository'
import { InMemoryReservationsRepository } from '@/infra/database/in-memory/in-memory-reservations-repository'
import { Event } from '@/domain/enterprise/entities/event'
import { Reservation } from '@/domain/enterprise/entities/reservation'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'

let eventsRepository: InMemoryEventsRepository
let reservationsRepository: InMemoryReservationsRepository
let sut: ListEventsUseCase

function makeEvent(
  id: string,
  title: string,
  eventDate: string,
  city = 'Vila Velha',
) {
  return Event.create(
    {
      title,
      description: 'Descrição',
      city,
      location: 'Sede',
      eventDate: new Date(eventDate),
      startTime: '19:00',
      capacity: 10,
    },
    new UniqueEntityID(id),
  )
}

describe('ListEventsUseCase', () => {
  beforeEach(() => {
    eventsRepository = new InMemoryEventsRepository()
    reservationsRepository = new InMemoryReservationsRepository()
    sut = new ListEventsUseCase(eventsRepository, reservationsRepository)

    eventsRepository.items.push(
      makeEvent('event-2', 'Noite de Networking', '2026-12-12'),
      makeEvent('event-1', 'Imersão de Vendas', '2026-12-05'),
    )
  })

  it('lista os eventos ordenados pela data', async () => {
    const result = await sut.execute({})

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.events.map(({ event }) => event.id.toString())).toEqual([
        'event-1',
        'event-2',
      ])
    }
  })

  it('busca pelo título sem diferenciar maiúsculas', async () => {
    const result = await sut.execute({ search: 'NETWORKING' })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.events).toHaveLength(1)
      expect(result.value.events[0].event.title).toBe('Noite de Networking')
    }
  })

  it('filtra pela cidade', async () => {
    eventsRepository.items.push(
      makeEvent('event-3', 'Noite de Networking', '2026-12-20', 'São Paulo'),
    )

    const result = await sut.execute({ city: 'São Paulo' })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.events.map(({ event }) => event.id.toString())).toEqual([
        'event-3',
      ])
    }
  })

  it('filtra pela cidade sem diferenciar maiúsculas', async () => {
    const result = await sut.execute({ city: 'vila velha' })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) expect(result.value.events).toHaveLength(2)
  })

  it('filtra pela cidade com parte do nome', async () => {
    eventsRepository.items.push(
      makeEvent('event-3', 'Noite de Networking', '2026-12-20', 'São Paulo'),
      makeEvent('event-4', 'Café com Negócios', '2026-12-22', 'São Luís'),
    )

    const result = await sut.execute({ city: 'são' })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.events.map(({ event }) => event.id.toString())).toEqual([
        'event-3',
        'event-4',
      ])
    }
  })

  it('combina o filtro de cidade com a busca pelo nome', async () => {
    eventsRepository.items.push(
      makeEvent('event-3', 'Noite de Networking', '2026-12-20', 'São Paulo'),
    )

    const result = await sut.execute({ search: 'networking', city: 'São Paulo' })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.events.map(({ event }) => event.id.toString())).toEqual([
        'event-3',
      ])
    }
  })

  it('devolve lista vazia quando nenhum evento é da cidade', async () => {
    const result = await sut.execute({ city: 'Manaus' })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) expect(result.value.events).toEqual([])
  })

  it('devolve quantas reservas cada evento tem', async () => {
    reservationsRepository.items.push(
      Reservation.create({
        eventId: 'event-1',
        memberName: 'Ana',
        memberEmail: 'ana@exemplo.com',
      }),
    )

    const result = await sut.execute({})

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      const imersao = result.value.events.find(
        ({ event }) => event.id.toString() === 'event-1',
      )
      expect(imersao?.reservedCount).toBe(1)
    }
  })
})
