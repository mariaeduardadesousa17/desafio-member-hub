import { Controller, Get, HttpCode } from '@nestjs/common'
import { ListCitiesUseCase } from '@/domain/application/use-cases/events/list-cities-use-case'
import { CustomHttpException } from '@/infra/http/exception/custom-http.exception'

@Controller('/events')
export class ListCitiesController {
  constructor(private listCities: ListCitiesUseCase) {}

  @Get('cities')
  @HttpCode(200)
  async handle() {
    const result = await this.listCities.execute()

    if (result.isLeft()) {
      throw new CustomHttpException(result.value)
    }

    return {
      success: true,
      data: result.value.cities,
    }
  }
}
