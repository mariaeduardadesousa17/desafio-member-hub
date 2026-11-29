import { Injectable } from '@nestjs/common'
import { Either, right } from '@/core/either'
import { UseCaseError } from '@/core/errors/use-case-error'
import { EventsRepository } from '@/domain/application/repositories/events-repository'

type ListCitiesResponse = Either<UseCaseError<unknown>, { cities: string[] }>

@Injectable()
export class ListCitiesUseCase {
  constructor(private eventsRepository: EventsRepository) {}

  async execute(): Promise<ListCitiesResponse> {
    const cities = await this.eventsRepository.findCities()

    return right({ cities })
  }
}
