export interface VectorSearchResult {
  text: string;
  similarity: number;
  metadata?: Record<string, string | number | boolean>;
}

export interface VectorSearchResponse {
  results: VectorSearchResult[];
  error?: string;
}

export interface SearchProvider {
  search: (query: string) => Promise<VectorSearchResponse>;
}

// Mock search provider for development
export class MockSearchProvider implements SearchProvider {
  async search(query: string): Promise<VectorSearchResponse> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    return {
      results: [
        {
          text: "This is a sample result that matches your query: '" + query + "'",
          similarity: 0.92,
          metadata: {
            source: "mock-database",
            timestamp: Date.now(),
          }
        },
        {
          text: "Here's another relevant result for: '" + query + "'",
          similarity: 0.85,
          metadata: {
            source: "mock-database",
            timestamp: Date.now(),
          }
        }
      ]
    };
  }
}

// You can implement real providers later by implementing the SearchProvider interface
export class PineconeSearchProvider implements SearchProvider {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async search(query: string): Promise<VectorSearchResponse> {
    // TODO: Implement real Pinecone search
    throw new Error("Not implemented");
  }
}