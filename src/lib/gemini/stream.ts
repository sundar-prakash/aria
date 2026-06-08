import 'server-only'

/**
 * Streaming response helpers for Gemini API.
 * Stub — will be implemented when streaming AI responses are needed.
 *
 * @module lib/gemini/stream
 */

/**
 * Creates a ReadableStream from Gemini streaming response chunks.
 * Stub for future streaming implementation.
 *
 * @param _chunks - Async iterable of response chunks
 * @returns ReadableStream of text chunks
 */
export function createStreamFromChunks(
  _chunks: AsyncIterable<{ text: () => string }>
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder()

  return new ReadableStream({
    async start(controller) {
      for await (const chunk of _chunks) {
        controller.enqueue(encoder.encode(chunk.text()))
      }
      controller.close()
    },
  })
}
