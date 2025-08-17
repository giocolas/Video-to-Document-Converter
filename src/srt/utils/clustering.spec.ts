/* eslint-disable @typescript-eslint/no-unused-vars */
import { tokenize, stringify, SRTToken } from './tokenizer';
import {
  clusterByTime,
  clusterByMeaning,
  clusterByTopic,
  SRTTopic,
  SRTTokenWithEmbeddings,
} from './clustering';
import { embeddings } from './clustering.embeddings';

const MOCK_SRT_1 = `1
00:00:00,000 --> 00:00:00,100
first

2
00:00:00,300 --> 00:00:00,500
part.

3
00:00:01,501 --> 00:00:01,750
second part.`;

const CLUSTERED_SRT_1 = `1
00:00:00,000 --> 00:00:00,500
first part.

3
00:00:01,501 --> 00:00:01,750
second part.`;

const MOCK_SRT_1b = `1
00:00:00,000 --> 00:00:00,100
first.

2
00:00:00,300 --> 00:00:00,500
part.

3
00:00:01,501 --> 00:00:01,750
second part.`;

const MOCK_SRT_2 = `1
00:00:00,000 --> 00:00:00,100
la pizza e' un piatto italiano.

2
00:00:00,300 --> 00:00:00,500
si tratta di pasta stesa

3
00:00:00,600 --> 00:00:01,000
a disco con pomodori e mozzarella.

4
00:00:01,100 --> 00:00:01,300
la pasta e' un'altro piatto italiano.

5
00:00:01,500 --> 00:00:01,600
si.

6
00:00:03,000 --> 00:00:03,500
tipo spaghetti con pancetta e pomodori.

7
00:00:05,000 --> 00:00:05,500
poi da noi

8
00:00:06,000 --> 00:00:06,500
si beve tanta birra.`;

const TOKENIZED_SRT_2: SRTTokenWithEmbeddings[] = [
  {
    id: 1,
    start: 0,
    end: 100,
    text: "la pizza e' un piatto italiano.",
    embedding: embeddings[1],
  },
  {
    id: 2,
    start: 300,
    end: 1000,
    text: 'si tratta di pasta stesa a disco con pomodori e mozzarella.',
    embedding: embeddings[2],
  },
  {
    id: 3,
    start: 1100,
    end: 1300,
    text: "la pasta e' un'altro piatto italiano.",
    embedding: embeddings[3],
  },
  { id: 4, start: 1500, end: 1600, text: 'si.', embedding: embeddings[4] },
  {
    id: 5,
    start: 3000,
    end: 3500,
    text: 'tipo spaghetti con pancetta e pomodori.',
    embedding: embeddings[5],
  },
  {
    id: 6,
    start: 5000,
    end: 6500,
    text: 'poi da noi si beve tanta birra.',
    embedding: embeddings[6],
  },
];

describe('SRT Clustering', () => {
  describe('Cluster by time proximity', () => {
    it('should cluster the SRT by time proximity', () => {
      const tokens = tokenize(MOCK_SRT_1);
      const clustered = clusterByTime(tokens, 1000);
      expect(stringify(clustered)).toEqual(CLUSTERED_SRT_1);
    });

    it('should not cluster stop sentences', () => {
      const tokens = tokenize(MOCK_SRT_1b);
      const clustered = clusterByTime(tokens, 1000);
      expect(stringify(clustered)).toEqual(MOCK_SRT_1b);
    });
  });

  describe('Cluster by meaning proximity', () => {
    it('should cluster the SRT by meaning proximity', () => {
      const clustered = clusterByMeaning(TOKENIZED_SRT_2, 0.3);
      expect(clustered.length).toBeGreaterThan(0);
      expect(clustered.every((cluster) => cluster.length > 0)).toBe(true);
    });

    it('should handle complex clustering with multiple levels', () => {
      // Create a larger dataset to force hierarchical clustering with internal nodes
      const complexTokens: SRTTokenWithEmbeddings[] = [
        {
          id: 1,
          start: 0,
          end: 100,
          text: 'first topic about food',
          embedding: embeddings[1],
        },
        {
          id: 2,
          start: 200,
          end: 300,
          text: 'second topic about food',
          embedding: embeddings[2],
        },
        {
          id: 3,
          start: 400,
          end: 500,
          text: 'third topic about food',
          embedding: embeddings[3],
        },
        {
          id: 4,
          start: 600,
          end: 700,
          text: 'completely different topic about technology',
          embedding: embeddings[4],
        },
        {
          id: 5,
          start: 800,
          end: 900,
          text: 'another tech topic',
          embedding: embeddings[5],
        },
        {
          id: 6,
          start: 1000,
          end: 1100,
          text: 'sports discussion here',
          embedding: embeddings[6],
        },
      ];

      // Use a threshold that will create multiple clustering levels
      const clustered = clusterByMeaning(complexTokens, 0.5);

      // Verify the clustering results
      expect(clustered.length).toBeGreaterThan(0);
      expect(clustered.every((cluster) => cluster.length > 0)).toBe(true);

      // Verify that tokens within each cluster are sorted by id
      clustered.forEach((cluster) => {
        for (let i = 1; i < cluster.length; i++) {
          expect(cluster[i].id).toBeGreaterThan(cluster[i - 1].id);
        }
      });

      // Verify that clusters are sorted by the first token's id
      for (let i = 1; i < clustered.length; i++) {
        expect(clustered[i][0].id).toBeGreaterThan(clustered[i - 1][0].id);
      }
    });

    it('should use default distance threshold when not specified', () => {
      // Test that the default distanceThreshold (0.3) is used when not specified
      const clustered = clusterByMeaning(TOKENIZED_SRT_2);

      expect(clustered.length).toBeGreaterThan(0);
      expect(clustered.every((cluster) => cluster.length > 0)).toBe(true);

      // Verify that tokens within each cluster are sorted by id
      clustered.forEach((cluster) => {
        for (let i = 1; i < cluster.length; i++) {
          expect(cluster[i].id).toBeGreaterThan(cluster[i - 1].id);
        }
      });

      // Verify that clusters are sorted by the first token's id
      for (let i = 1; i < clustered.length; i++) {
        expect(clustered[i][0].id).toBeGreaterThan(clustered[i - 1][0].id);
      }
    });
  });

  describe('Cluster by topic', () => {
    it('should cluster the SRT by topic', () => {
      const tokens = tokenize(MOCK_SRT_1);
      const topics: SRTTopic[] = [
        {
          title: 'topic1',
          starts_at: 1,
          abstract: 'abstract1',
        },
        {
          title: 'topic2',
          starts_at: 3,
          abstract: 'abstract2',
        },
      ];

      const clustered = clusterByTopic(tokens, topics);
      expect(clustered).toEqual([
        {
          title: 'topic1',
          starts_at: 1,
          abstract: 'abstract1',
          tokens: [tokens[0], tokens[1]],
        },
        {
          title: 'topic2',
          starts_at: 3,
          abstract: 'abstract2',
          tokens: [tokens[2]],
        },
      ]);
    });
  });
});
