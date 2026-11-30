import { createHash } from 'node:crypto';
import { failure, is_id, is_text, utc_timestamp } from './common.mjs';

const columns = ['service_ref', 'name'];

export function mock_sheets_staging(input, dataset, fixture) {
  const trace_id = input?.trace_id;
  if (!is_id(trace_id) || !is_id(input?.company_id) || !is_id(input?.branch_id)
    || !is_id(input?.dataset_id)) return failure(trace_id, 'invalid', 'SHEETS_REQUEST_INVALID');
  if (dataset?.enabled !== true || input.company_id !== dataset.company_id
    || input.branch_id !== dataset.branch_id || input.dataset_id !== dataset.dataset_id) {
    return failure(trace_id, 'forbidden', 'SHEETS_DATASET_DENIED');
  }
  const effective_at = utc_timestamp(dataset.effective_at);
  if (!is_id(dataset.version) || !is_id(dataset.spreadsheet_id) || !/^[A-Za-z0-9_-]+$/.test(dataset.spreadsheet_id)
    || !is_text(dataset.range, 256) || !effective_at) return failure(trace_id, 'invalid', 'SHEETS_CONFIG_INVALID');

  const request = {
    method: 'GET',
    path: '/v4/spreadsheets/' + encodeURIComponent(dataset.spreadsheet_id)
      + '/values/' + encodeURIComponent(dataset.range),
    query: { majorDimension: 'ROWS', valueRenderOption: 'FORMULA' },
  };
  if (fixture?.kind === 'timeout' || fixture?.status === 429 || fixture?.status >= 500) {
    return { ...failure(trace_id, 'retryable', 'SHEETS_TEMPORARY_FAILURE'), request };
  }
  if (fixture?.status === 401 || fixture?.status === 403) {
    return { ...failure(trace_id, 'forbidden', 'SHEETS_REQUEST_DENIED'), request };
  }
  const range = fixture?.body;
  if (fixture?.status !== 200 || range?.range !== dataset.range || range?.majorDimension !== 'ROWS'
    || !Array.isArray(range?.values) || range.values.length > 1001) {
    return { ...failure(trace_id, 'invalid', 'SHEETS_RESPONSE_INVALID'), request };
  }
  const [header, ...rows] = range.values;
  if (!Array.isArray(header) || header.length !== columns.length || columns.some((key, index) => header[index] !== key)) {
    return { ...failure(trace_id, 'invalid', 'SHEETS_HEADER_INVALID'), request };
  }

  const refs = new Set();
  const validated_rows = [];
  const errors = [];
  for (const [index, row] of rows.entries()) {
    if (!Array.isArray(row) || row.length !== 2 || !is_id(row[0]) || row[0].startsWith('=')
      || !is_text(row[1], 256) || row[1].trimStart().startsWith('=')) {
      errors.push({ row: index + 2, error_code: 'SHEETS_ROW_INVALID' });
    } else if (refs.has(row[0])) {
      errors.push({ row: index + 2, error_code: 'SHEETS_REFERENCE_DUPLICATE' });
    } else {
      refs.add(row[0]);
      validated_rows.push({ service_ref: row[0], name: row[1] });
    }
  }

  return {
    status: errors.length ? 'invalid' : 'ok',
    data: {
      dataset_id: dataset.dataset_id,
      version: dataset.version,
      checksum: createHash('sha256').update(JSON.stringify(range.values)).digest('hex'),
      effective_at,
      validated_rows,
      errors,
    },
    trace_id,
    request,
  };
}
