/**
 * AI provider abstraction. The app talks to this interface, not a vendor SDK,
 * so Anthropic / OpenAI / a local mock are interchangeable.
 *
 * TODO(ai): implement AnthropicProvider / OpenAIProvider using the official
 * SDKs and the server-side keys (ANTHROPIC_API_KEY / OPENAI_API_KEY). Until a
 * key is present the MockProvider is used so the product is fully functional.
 * Keys MUST stay server-side — only import this from route handlers.
 */
export interface AIProvider {
  readonly name: string;
  complete(prompt: string, opts?: { system?: string }): Promise<string>;
}

class MockProvider implements AIProvider {
  readonly name = "mock";
  async complete(): Promise<string> {
    // The deterministic generators (plan.ts / simulate.ts) do the real work in
    // mock mode; this method is only hit if a route asks the provider directly.
    return "";
  }
}

export function getProvider(): AIProvider {
  const provider = process.env.AI_PROVIDER;
  const hasAnthropic = !!process.env.ANTHROPIC_API_KEY;
  const hasOpenAI = !!process.env.OPENAI_API_KEY;

  if (provider === "anthropic" && hasAnthropic) {
    // TODO(ai): return new AnthropicProvider(process.env.ANTHROPIC_API_KEY!)
  }
  if (provider === "openai" && hasOpenAI) {
    // TODO(ai): return new OpenAIProvider(process.env.OPENAI_API_KEY!)
  }
  return new MockProvider();
}

export function isLiveAI(): boolean {
  return getProvider().name !== "mock";
}
