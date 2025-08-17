import { agnes } from 'ml-hclust';
import * as cosineSimilarity from 'cosine-similarity';
import { SRTToken } from './tokenizer';

export interface SRTTopic {
  title: string;
  abstract: string;
  starts_at: number;
  tokens?: SRTToken[];
}

export interface SRTTokenWithEmbeddings extends SRTToken {
  embedding: number[];
}

export const clusterByTime = (tokens: SRTToken[], time: number): SRTToken[] => {
  const clusters = tokens.reduce<SRTToken[][]>((acc, token) => {
    if (acc.length === 0) {
      acc.push([token]);
    } else {
      const lastCluster = acc[acc.length - 1];
      const lastToken = lastCluster[lastCluster.length - 1];
      const timeDiff = token.start - lastToken.end;
      const endsWithPeriod = lastToken.text.trim().endsWith('.');

      // Start a new cluster if:
      // 1. Time difference exceeds or equals threshold OR
      // 2. Previous token ends with a period
      if (timeDiff >= time || endsWithPeriod) {
        acc.push([token]);
      } else {
        lastCluster.push(token);
      }
    }
    return acc;
  }, []);

  // Merge tokens in each cluster
  return clusters.map((cluster) => {
    if (cluster.length === 1) {
      return cluster[0];
    }

    return {
      id: cluster[0].id, // Use the ID of the first token in the cluster
      start: cluster[0].start,
      end: cluster[cluster.length - 1].end,
      text: cluster
        .map((t) => t.text)
        .join(' ')
        .trim(),
    };
  });
};

// === COSINE DISTANCE ===
const cosineDistance = (a: number[], b: number[]): number => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  return 1 - cosineSimilarity(a, b);
};

export const clusterByMeaning = (
  tokens: SRTTokenWithEmbeddings[],
  distanceThreshold = 0.3,
): SRTTokenWithEmbeddings[][] => {
  const vectors = tokens.map((t) => t.embedding);
  const n = vectors.length;

  // === Build distance matrix ===
  const distanceMatrix: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) =>
      i === j ? 0 : cosineDistance(vectors[i], vectors[j]),
    ),
  );

  // === Agglomerative clustering ===
  const tree = agnes(distanceMatrix, { method: 'average' });

  // === Cut tree by distance threshold
  const clusterNodes = tree.cut(distanceThreshold);

  // === Convert clusters to label array
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const clusterLabels: number[] = Array(tokens.length).fill(-1);
  clusterNodes.forEach((node, clusterId) => {
    const indexes: number[] = [];

    const collectIndexes = (n: typeof node): void => {
      if (n.isLeaf) {
        indexes.push(n.index);
      } else {
        collectIndexes(n.children[0]);
        collectIndexes(n.children[1]);
      }
    };

    collectIndexes(node);
    indexes.forEach((i) => {
      clusterLabels[i] = clusterId;
    });
  });

  // === Group tokens by cluster label
  const clustersMap = new Map<number, SRTTokenWithEmbeddings[]>();
  tokens.forEach((token, i) => {
    const label = clusterLabels[i];
    if (!clustersMap.has(label)) clustersMap.set(label, []);
    clustersMap.get(label)!.push(token);
  });

  // === Sort tokens inside each group by id
  const sortedClusters: SRTTokenWithEmbeddings[][] = Array.from(
    clustersMap.values(),
  ).map((group) => group.sort((a, b) => a.id - b.id));

  // === Sort all groups by the first token's id
  sortedClusters.sort((a, b) => a[0].id - b[0].id);

  return sortedClusters;
};

export const clusterByTopic = (tokens: SRTToken[], topics: SRTTopic[]) => {
  const sortedTopics = [...topics].sort((a, b) => a.starts_at - b.starts_at);
  const sortedTokens = [...tokens].sort((a, b) => a.id - b.id);

  return sortedTopics.map((topic, index) => {
    const startId = topic.starts_at;
    const endId =
      index + 1 < sortedTopics.length
        ? sortedTopics[index + 1].starts_at
        : Infinity;

    const topicTokens = sortedTokens.filter(
      (token) => token.id >= startId && token.id < endId,
    );

    return {
      ...topic,
      tokens: topicTokens,
    };
  });
};
