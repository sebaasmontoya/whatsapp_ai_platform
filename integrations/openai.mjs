import { failure, is_id, is_text } from './common.mjs';

export function mock_openai_responses(request_input, config, fixture) {
  const { input, trace_id } = request_input ?? {};
  if (!is_id(trace_id) || !is_text(input, 12000) || !is_id(config?.runtime_model)) {
    return failure(trace_id, 'invalid', 'OPENAI_REQUEST_INVALID');
  }

  const request = {
    method: 'POST',
    path: '/v1/responses',
    body: { model: config.runtime_model, input, store: false },
  };
  if (fixture?.kind === 'timeout' || fixture?.status === 429 || fixture?.status >= 500) {
    return { ...failure(trace_id, 'retryable', 'OPENAI_TEMPORARY_FAILURE'), request };
  }
  if (fixture?.status === 401 || fixture?.status === 403) {
    return { ...failure(trace_id, 'forbidden', 'OPENAI_REQUEST_DENIED'), request };
  }
  if (fixture?.status !== 200) return { ...failure(trace_id, 'invalid', 'OPENAI_FIXTURE_INVALID'), request };

  const response = fixture.body;
  if (response?.object !== 'response' || !is_id(response?.id) || !Array.isArray(response?.output)) {
    return { ...failure(trace_id, 'invalid', 'OPENAI_RESPONSE_INVALID'), request };
  }
  if (response.status !== 'completed') return { ...failure(trace_id, 'needs_human', 'OPENAI_NOT_COMPLETED'), request };

  const parts = response.output
    .filter((item) => item?.type === 'message' && item.role === 'assistant' && item.status === 'completed'
      && Array.isArray(item.content))
    .flatMap((item) => item.content);
  const output_text = parts
    .filter((part) => part?.type === 'output_text' && typeof part.text === 'string')
    .map((part) => part.text)
    .join('');
  if (parts.some((part) => part?.type === 'refusal') || !is_text(output_text, 16000)) {
    return { ...failure(trace_id, 'needs_human', 'OPENAI_TEXT_UNAVAILABLE'), request };
  }
  return { status: 'ok', data: { response_id: response.id, output_text }, trace_id, request };
}
