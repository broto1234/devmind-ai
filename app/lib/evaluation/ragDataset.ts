export const ragEvaluationDataset = [
  {
    id: "rag-test-001",
    question: "How many vacation days do employees receive?",
    relevantChunkIds: ["255337f5-8a1e-4e6a-9924-1c6a360a4860"],
  },
];


export function evaluateRetrieval(
  retrievedChunkIds: string[],
  relevantChunkIds: string[],
) {

  const relevantRetrieved = retrievedChunkIds.filter(
    (chunkId) => relevantChunkIds.includes(chunkId),
  );

  const precision = retrievedChunkIds.length === 0 ?
    0 : relevantRetrieved.length / retrievedChunkIds.length;

  const recall = relevantChunkIds.length === 0 ?
    0 : relevantRetrieved.length / relevantChunkIds.length;

  return {
    relevantRetrieved,
    precision,
    recall,
  };
}