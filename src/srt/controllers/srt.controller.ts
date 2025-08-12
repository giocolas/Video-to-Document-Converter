import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IndexSrtDto } from '../dto/index-srt.dto';
import { TokenizerService } from '../services/tokenizer.service';
import { PromptsService } from '../services/prompts.service';

@ApiTags('SRT')
@Controller('srt')
export class SrtController {
  constructor(
    private readonly tokenizerService: TokenizerService,
    private readonly promptsService: PromptsService,
  ) {}

  @Post('index')
  @ApiOperation({ summary: 'Index SRT content' })
  async index(@Body() body: IndexSrtDto) {
    const tokens = this.tokenizerService.tokenize(body.srt);
    const compactedSrt = this.tokenizerService.toString(tokens);

    // Detect language & Normalize Domain Vocabulary
    const [lang, domainSrt] = await this.promptsService.asManyJson<
      [{ lang: string; name: string }, { srt: string }]
    >(['@detect-lang', '@srt-index-apply-vocabulary'], {
      text: this.tokenizerService.asText(tokens, 2),
      srt: compactedSrt,
      vocabulary: body.vocabulary || 'No vocabulary provided!',
    });

    // Process SRT content
    const [headers, content] = await this.promptsService.asManyJson<
      [{ title: string; abstract: string }, { text: string }]
    >(['@srt-index-headers', '@srt-index-content'], {
      lang,
      srt: domainSrt.srt,
    });

    // Other analysis that depends on the content
    const [labels, topics, qas] = await this.promptsService.asManyJson<
      [
        { items: { value: string; reason: string }[] },
        {
          items: {
            start_at: string;
            end_at: string;
            title: string;
            abstract: string;
          }[];
        },
        [{ items: string[] }],
      ]
    >(['@srt-index-labels', '@srt-index-topics', '@generate-qa'], {
      lang,
      srt: domainSrt.srt,
      labels: body.labels || 'No labels provided!',
      content: content.text,
    });

    return {
      lang,
      headers,
      content: content.text,
      labels: labels.items,
      topics: topics.items,
      qas,
      domainSrt,
      compactedSrt,
      // srt: body.srt,
    };
  }
}
