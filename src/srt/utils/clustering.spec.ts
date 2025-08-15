/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { tokenize, stringify } from './tokenizer';
import {
  clusterByTime,
  clusterByMeaning,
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

2
00:00:01,501 --> 00:00:01,750
second part.`;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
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
    end: 500,
    text: 'si tratta di pasta stesa',
    embedding: embeddings[2],
  },
  {
    id: 3,
    start: 600,
    end: 1000,
    text: 'a disco con pomodori e mozzarella.',
    embedding: embeddings[3],
  },
  {
    id: 4,
    start: 1100,
    end: 1300,
    text: "la pasta e' un'altro piatto italiano.",
    embedding: embeddings[4],
  },
  { id: 5, start: 1500, end: 1600, text: 'si.', embedding: embeddings[5] },
  {
    id: 6,
    start: 3000,
    end: 3500,
    text: 'tipo spaghetti con pancetta e pomodori.',
    embedding: embeddings[6],
  },
  {
    id: 7,
    start: 5000,
    end: 5500,
    text: 'poi da noi',
    embedding: embeddings[7],
  },
  {
    id: 8,
    start: 6000,
    end: 6500,
    text: 'si beve tanta birra.',
    embedding: embeddings[8],
  },
];

describe('SRT Clustering', () => {
  it('should cluster the SRT by time proximity', () => {
    const tokens = tokenize(MOCK_SRT_1);
    const clustered = clusterByTime(tokens, 1000);
    expect(stringify(clustered)).toEqual(CLUSTERED_SRT_1);
  });

  it('should cluster the SRT by meaning proximity', () => {
    const clustered = clusterByMeaning(TOKENIZED_SRT_2);
    console.log(clustered);
  });

  it('should cluster tokens with hierarchical structure (covering non-leaf nodes)', () => {
    // Create a dataset that will force the clustering algorithm to create
    // internal (non-leaf) nodes, thus exercising lines 78-79
    const tokensForHierarchicalClustering: SRTTokenWithEmbeddings[] = [
      {
        id: 1,
        start: 0,
        end: 100,
        text: 'first topic about cars',
        embedding: embeddings[1], // Different embeddings to create hierarchy
      },
      {
        id: 2,
        start: 200,
        end: 300,
        text: 'second topic about cars',
        embedding: embeddings[2], // Similar to first but different enough
      },
      {
        id: 3,
        start: 400,
        end: 500,
        text: 'different topic about food',
        embedding: embeddings[6], // Very different from cars topics
      },
      {
        id: 4,
        start: 600,
        end: 700,
        text: 'another food topic',
        embedding: embeddings[7], // Similar to food topic
      },
    ];

    // Use a lower threshold to force hierarchical clustering
    const clustered = clusterByMeaning(tokensForHierarchicalClustering, 0.1);

    // Should produce multiple clusters due to low threshold
    expect(clustered.length).toBeGreaterThan(1);

    // Each cluster should contain tokens
    clustered.forEach((cluster) => {
      expect(cluster.length).toBeGreaterThan(0);
      // Verify tokens are ordered by id within each cluster
      for (let i = 1; i < cluster.length; i++) {
        expect(cluster[i].id).toBeGreaterThan(cluster[i - 1].id);
      }
    });

    // Verify clusters are ordered by first token id
    for (let i = 1; i < clustered.length; i++) {
      expect(clustered[i][0].id).toBeGreaterThan(clustered[i - 1][0].id);
    }
  });

  it('should handle edge case with higher distance threshold creating fewer clusters', () => {
    // Test with higher threshold to potentially create different tree structure
    const tokensForBroadClustering: SRTTokenWithEmbeddings[] = [
      {
        id: 1,
        start: 0,
        end: 100,
        text: 'text one',
        embedding: embeddings[1],
      },
      {
        id: 2,
        start: 200,
        end: 300,
        text: 'text two',
        embedding: embeddings[3],
      },
      {
        id: 3,
        start: 400,
        end: 500,
        text: 'text three',
        embedding: embeddings[5],
      },
    ];

    // Use a high threshold to potentially merge more clusters
    const clustered = clusterByMeaning(tokensForBroadClustering, 0.8);

    // Should still return valid clusters
    expect(clustered.length).toBeGreaterThan(0);
    clustered.forEach((cluster) => {
      expect(cluster.length).toBeGreaterThan(0);
    });
  });
});
