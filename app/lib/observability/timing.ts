export function startTimer() {
  const start = performance.now();

  return {
    elapsed: () => Math.round(performance.now() - start),
  };
}