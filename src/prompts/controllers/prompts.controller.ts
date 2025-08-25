import { Controller, Get, Param } from '@nestjs/common';
import { PromptsService } from '../services/prompts.service';
import { ListPromptsDto, GetPromptDto } from '../dto';
import { ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Prompts')
@Controller('prompts')
export class PromptsController {
  constructor(private readonly promptsService: PromptsService) {}

  @Get()
  @ApiResponse({
    status: 200,
    description: 'A list of available prompts.',
    type: ListPromptsDto,
  })
  async listPrompts(): Promise<ListPromptsDto> {
    const items = await this.promptsService.listPrompts();
    return { items };
  }

  @Get(':name')
  @ApiResponse({
    status: 200,
    description: 'The content of a specific prompt.',
    type: GetPromptDto,
  })
  @ApiResponse({ status: 404, description: 'Prompt not found.' })
  async getPrompt(@Param('name') name: string): Promise<GetPromptDto> {
    const source = await this.promptsService.getPrompt(name);
    return { source };
  }
}
