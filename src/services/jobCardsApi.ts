import {
  AdvanceJobStageResponseSchema,
  ApiErrorResponseSchema,
  JobCardDetailResponseSchema,
  JobCardsListResponseSchema,
  QuoteDecisionResponseSchema,
  type JobCardDetail,
  type JobCardSummary,
  type JobStage,
  type LocalizedText,
  type QuoteDecision,
} from '../types/jobCard';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly localizedMessage?: LocalizedText;

  constructor(options: {
    message: string;
    status: number;
    code: string;
    localizedMessage?: LocalizedText;
  }) {
    super(options.message);
    this.name = 'ApiClientError';
    this.status = options.status;
    this.code = options.code;
    this.localizedMessage = options.localizedMessage;
  }
}

async function parseErrorResponse(response: Response): Promise<ApiClientError> {
  let rawJson: unknown = null;
  try {
    rawJson = await response.json();
  } catch {
    return new ApiClientError({
      message: `Request failed with status ${response.status}`,
      status: response.status,
      code: 'HTTP_ERROR',
    });
  }

  const parsedError = ApiErrorResponseSchema.safeParse(rawJson);
  if (parsedError.success) {
    return new ApiClientError({
      message: parsedError.data.error.message.en,
      status: response.status,
      code: parsedError.data.error.code,
      localizedMessage: parsedError.data.error.message,
    });
  }

  return new ApiClientError({
    message: `Request failed with status ${response.status}`,
    status: response.status,
    code: 'HTTP_ERROR',
  });
}

async function fetchValidatedJson<T>(
  path: string,
  init: RequestInit | undefined,
  parse: (data: unknown) => { success: true; data: T } | { success: false },
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...init?.headers,
      },
      ...init,
    });
  } catch {
    throw new ApiClientError({
      message: 'Network error while communicating with workshop API',
      status: 0,
      code: 'NETWORK_ERROR',
      localizedMessage: {
        ar: 'تعذر الاتصال بالشبكة. تحقق من الاتصال وحاول مجدداً.',
        en: 'Network error. Please check your connection and try again.',
      },
    });
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  let json: unknown;
  try {
    json = await response.json();
  } catch {
    throw new ApiClientError({
      message: 'Invalid JSON received from API',
      status: response.status,
      code: 'INVALID_RESPONSE_JSON',
      localizedMessage: {
        ar: 'استجابة الخادم غير صالحة.',
        en: 'Received invalid JSON response from server.',
      },
    });
  }

  const validated = parse(json);
  if (!validated.success) {
    throw new ApiClientError({
      message: 'API response failed schema validation',
      status: response.status,
      code: 'SCHEMA_VALIDATION_ERROR',
      localizedMessage: {
        ar: 'البيانات المستلمة من الخادم غير مطابقة للصيغة المتوقعة.',
        en: 'Received malformed data from server.',
      },
    });
  }

  return validated.data;
}

export async function fetchJobCards(): Promise<JobCardSummary[]> {
  const result = await fetchValidatedJson('/api/job-cards', undefined, (data) =>
    JobCardsListResponseSchema.safeParse(data),
  );
  return result.jobCards;
}

export async function fetchJobCardById(id: string): Promise<JobCardDetail> {
  const result = await fetchValidatedJson(`/api/job-cards/${encodeURIComponent(id)}`, undefined, (data) =>
    JobCardDetailResponseSchema.safeParse(data),
  );
  return result.jobCard;
}

export async function advanceJobCardStage(id: string, nextStage?: JobStage): Promise<JobCardDetail> {
  const result = await fetchValidatedJson(
    `/api/job-cards/${encodeURIComponent(id)}/advance`,
    {
      method: 'POST',
      body: JSON.stringify(nextStage ? { nextStage } : {}),
    },
    (data) => AdvanceJobStageResponseSchema.safeParse(data),
  );
  return result.jobCard;
}

export async function submitQuoteDecision(
  id: string,
  decision: QuoteDecision,
): Promise<JobCardDetail> {
  const result = await fetchValidatedJson(
    `/api/job-cards/${encodeURIComponent(id)}/quote-decision`,
    {
      method: 'POST',
      body: JSON.stringify({ decision }),
    },
    (data) => QuoteDecisionResponseSchema.safeParse(data),
  );
  return result.jobCard;
}
