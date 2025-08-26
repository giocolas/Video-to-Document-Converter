import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IndexSrtDto } from '../dto/index-srt.dto';
import { IndexFileDto, IndexFileOutputDto } from '../dto/index-file.dto';
import { SRTService } from '../services/srt.service';

@ApiTags('SRT')
@Controller('srt')
export class SrtController {
  constructor(private readonly srtService: SRTService) {}

  @Post('index')
  @ApiOperation({ summary: 'Index SRT content' })
  async index(@Body() body: IndexSrtDto) {
    return await this.srtService.processIndex(body);

    // Get the raw tokens and detect language
    // const tokens = this.tokenizerService.tokenize(body.srt);
    // const compactedSrt = this.tokenizerService.toString(tokens);
    // const lang = await this.promptsService.asJson<{ id: string; name: string }>(
    //   '@detect-lang',
    //   {
    //     text: this.tokenizerService.toText(tokens, 2),
    //   },
    // );

    // // Apply vocabulary & refine the language
    // const refinedSrt = await this.promptsService.asJson<{ srt: string }>(
    //   '@srt-index-apply-vocabulary',
    //   {
    //     lang,
    //     srt: compactedSrt,
    //   },
    // );
    // const refinedTokens = this.tokenizerService.tokenize(refinedSrt.srt);

    // // Split the SRT into topics
    // const genTopics = await this.promptsService.asJson<{ items: SRTTopic[] }>(
    //   '@srt1-index-split-topics',
    //   {
    //     lang,
    //     tokens: JSON.stringify(refinedTokens),
    //   },
    // );
    // const fullTopics = clusterByTopic(refinedTokens, genTopics.items).map(
    //   (topic: SRTTopic) => {
    //     return {
    //       title: topic.title,
    //       abstract: topic.abstract,
    //       start: topic.tokens?.length ? ms2date(topic.tokens[0].start) : '',
    //       end: topic.tokens?.length
    //         ? ms2date(topic.tokens[topic.tokens.length - 1].end)
    //         : '',
    //       // content: topic.tokens?.map((token) => token.text).join('\n'),
    //       content: topic.tokens?.length
    //         ? this.tokenizerService.toTextList(topic.tokens)
    //         : [],
    //       refined: {},
    //     };
    //   },
    // );

    // for (const topic of topics1) {
    //   const refined = await this.promptsService.asJson<{
    //     title: string;
    //     content: string;
    //   }>('@srt1-index-topic-cleanup', {
    //     lang,
    //     topic,
    //   });

    //   topic.refined = refined;
    // }

    // const foo = await this.promptsService.asJson('@srt1-index-topic-cleanup', {
    //   lang,
    //   topic: topics1[0],
    // });

    // const topics2 = await Promise.all(
    //   topics1.map(async (topic) => {
    //     const foo = await this.promptsService.asJson(
    //       '@srt1-index-topic-cleanup',
    //       {
    //         lang,
    //         topic,
    //       },
    //     );

    //     return {
    //       ...topic,
    //       refined: foo,
    //     };
    //   }),
    // );

    // Detect language & Normalize Domain Vocabulary
    // const [lang, domainSrt] = await this.promptsService.asManyJson<
    //   [{ lang: string; name: string }, { srt: string }]
    // >(['@detect-lang', '@srt-index-apply-vocabulary'], {
    //   text: this.tokenizerService.asText(tokens, 2),
    //   srt: compactedSrt,
    // });

    // Process SRT content
    // const [headers, content] = await this.promptsService.asManyJson<
    //   [{ title: string; abstract: string }, { text: string }]
    // >(['@srt-index-headers', '@srt-index-content'], {
    //   lang,
    //   srt: domainSrt.srt,
    // });

    // Other analysis that depends on the content
    // const [labels, topics, qas] = await this.promptsService.asManyJson<
    //   [
    //     { items: { value: string; reason: string }[] },
    //     {
    //       items: {
    //         start_at: string;
    //         end_at: string;
    //         title: string;
    //         abstract: string;
    //       }[];
    //     },
    //     [{ items: string[] }],
    //   ]
    // >(['@srt-index-lables', '@srt-index-topics', '@generate-qa'], {
    //   lang,
    //   srt: domainSrt.srt,
    //   content: content.text,
    // });

    // return {
    //   lang,
    //   fullTopics,
    //   refinedText: this.tokenizerService.toTextList(refinedTokens),
    //   text: this.tokenizerService.toTextList(tokens),
    //   refinedSrt,
    //   compactedSrt,
    //   // topics1,
    //   // topics2,
    //   tokens,
    //   lang,
    //   headers,
    //   content: content.text,
    //   labels: labels.items,
    //   topics: topics.items,
    //   qas,
    //   domainSrt,
    //   compactedSrt,
    //   srt: body.srt,
    // };
  }

  @Post('file')
  @ApiOperation({ summary: 'Index SRT content by file name' })
  async indexFile(@Body() body: IndexFileDto): Promise<IndexFileOutputDto> {
    return await this.srtService.processFile(body);
  }
}
