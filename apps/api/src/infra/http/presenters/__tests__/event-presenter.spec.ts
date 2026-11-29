import { describe, it, expect } from 'vitest'
import { EventPresenter } from '../event-presenter'
import { Event } from '@/domain/enterprise/entities/event'
import { UniqueEntityID } from '@/core/entities/unique-entity-id'

describe('EventPresenter', () => {
  it('devolve eventDate como data pura (YYYY-MM-DD), sem hora nem fuso', () => {
    const event = Event.create(
      {
        title: 'Imersão de Vendas',
        description: 'Descrição',
        city: 'Vila Velha',
        location: 'Sede',
        eventDate: new Date('2026-12-05'),
        startTime: '19:00',
        capacity: 50,
      },
      new UniqueEntityID('event-1'),
    )

    const http = EventPresenter.toHTTP(event, 0)

    expect(http.eventDate).toBe('2026-12-05')
  })
})
