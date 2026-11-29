import { Module } from '@nestjs/common'
import { ListEventsUseCase } from '@/domain/application/use-cases/events/list-events-use-case'
import { GetEventUseCase } from '@/domain/application/use-cases/events/get-event-use-case'
import { ListCitiesUseCase } from '@/domain/application/use-cases/events/list-cities-use-case'
import { ListEventsController } from './list-events.controller'
import { GetEventController } from './get-event.controller'
import { ListCitiesController } from './list-cities.controller'

@Module({
  // ListCitiesController precisa vir antes do GetEventController:
  // senão GET /events/cities cai na rota /events/:id com id = 'cities'
  controllers: [ListEventsController, ListCitiesController, GetEventController],
  providers: [ListEventsUseCase, GetEventUseCase, ListCitiesUseCase],
})
export class EventsModule {}
