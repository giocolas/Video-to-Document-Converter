import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IndexSrtDto } from '../dto/index-srt.dto';
import { IndexFileDto, IndexFileOutputDto } from '../dto/index-file.dto';
import { TokenizerService } from '../services/tokenizer.service';
import { PromptsService } from '../services/prompts.service';
import { SRTService } from '../services/srt.service';
import { OutService } from '../services/out.service';
import { ms2pit } from '../utils/time';
import { mergeIndexParts, IndexPart } from '../utils/merge-index-parts';

@ApiTags('SRT')
@Controller('srt')
export class SrtController {
  constructor(
    private readonly tokenizerService: TokenizerService,
    private readonly promptsService: PromptsService,
    private readonly srtService: SRTService,
    private readonly outService: OutService,
  ) {}

  @Post('index')
  @ApiOperation({ summary: 'Index SRT content' })
  async index(@Body() body: IndexSrtDto) {
    const out = await this.promptsService.asJson<{ title: string }>(
      '@srt-index-one-shot',
      body,
    );

    return out;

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
    const raw = await this.srtService.get(body.fileName);
    const tokens = this.tokenizerService
      .tokenize(raw)
      .map((token, id) => ({ ...token, id: id + 1 }));
    const srt = this.tokenizerService.toString(tokens);

    const lang = await this.promptsService.asJson<{ id: string; name: string }>(
      '@detect-lang',
      {
        text: this.tokenizerService.toText(tokens, 2),
      },
    );

    // Extract index parts from the SRT content
    let rawIndexParts: {
      items: IndexPart[];
    } = { items: [] };

    // Split the main file in chunks if it's too long
    if (tokens.length > 150) {
      const chunks = this.tokenizerService.splitToChunks(tokens, 25, 10);
      const indexParts: IndexPart[][] = [];
      for (const chunk of chunks) {
        const chunkSrt = this.tokenizerService.toString(chunk);
        const rawIndexParts = await this.promptsService.asJson<{
          items: IndexPart[];
        }>('@file-index-parts-chunked', { srt: chunkSrt });
        indexParts.push(rawIndexParts.items);
      }

      // 3. merge the parts documents to a single document and avoid duplicates
      rawIndexParts = await this.promptsService.asJson<{
        items: IndexPart[];
      }>('@file-index-parts-chunked-merge', {
        data: JSON.stringify(indexParts),
      });

      // return { indexParts, rawIndexParts } as unknown as IndexFileOutputDto;

      // Extract index parts from the SRT content
      // One shot execution if file is small enough
    } else {
      rawIndexParts = await this.promptsService.asJson<{
        items: IndexPart[];
      }>('@file-index-parts-oneshot', { srt });
    }

    const mergedIndexParts = mergeIndexParts(tokens, rawIndexParts);

    // Refine parts
    // Can this go in parallel or is it overwhelming the LLM?
    for (const part of mergedIndexParts) {
      const refined = await this.promptsService.asJson<{
        title: string;
        content: string;
        keywords: string[];
      }>('@file-index-part-refine', {
        part,
        lang,
        vocabulary: body.vocabulary,
      });

      // Apply back to the current part:
      part.title = refined.title;
      part.content = refined.content;
      part.keywords = refined.keywords;
    }

    // Produce meeting title & abstract
    const head = await this.promptsService.asJson<{
      title: string;
      subtitle: string;
      abstract: string;
      keywords: string[];
    }>('@file-index-meeting-title', {
      lang,
      content: mergedIndexParts.map((part) => part.content).join('\n\n'),
      vocabulary: body.vocabulary,
    });

    // Build the final document structure
    const out: IndexFileOutputDto = {
      lang,
      ...head,
      contents: mergedIndexParts.map((part) => ({
        time: ms2pit([part.start_at, part.end_at]),
        title: part.title!,
        content: part.content!,
        keywords: part.keywords!,
      })),
    };

    await this.outService.write(body.fileName, out);
    return out;
  }
}
