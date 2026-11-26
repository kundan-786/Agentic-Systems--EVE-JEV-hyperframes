const QUESTION_TYPES = ["noul", "score", "choice", "box"] as const;

type QuestionType = (typeof QUESTION_TYPES)[number];

type ClientOption = {
  name: string;
  description: string;
};

type ClientQuestion = {
  id: string;
  type: QuestionType;
  instructions: string;
  options: ClientOption[];
};

type ClientImage = {
  name: string;
  format: "png" | "jpg" | "jpeg";
  dataBase64: string;
};

export class JevInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "JevInputError";
  }
}

export class JevConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "JevConfigError";
  }
}

const ID_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;
const RESERVED = new Set(["__proto__", "constructor", "prototype"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireId(value: unknown, label: string): string {
  if (typeof value !== "string") throw new JevInputError(`${label} must be text.`);
  const id = value.trim();
  if (!ID_PATTERN.test(id) || id.length > 64 || RESERVED.has(id)) {
    throw new JevInputError(
      `${label} "${id || value}" must start with a letter and use only letters, numbers, and underscores.`,
    );
  }
  return id;
}

function buildQuestions(value: unknown): Record<string, unknown> {
  if (!Array.isArray(value) || value.length === 0) {
    throw new JevInputError("Add at least one question.");
  }
  if (value.length > 20) throw new JevInputError("Ask at most 20 questions at once.");

  const questions: Record<string, unknown> = {};
  for (const entry of value) {
    if (!isRecord(entry)) throw new JevInputError("Each question needs a name, type, and instructions.");
    const id = requireId(entry.id, "Question name");
    if (id in questions) throw new JevInputError(`Question name "${id}" is used more than once.`);

    const type = entry.type;
    if (typeof type !== "string" || !QUESTION_TYPES.includes(type as QuestionType)) {
      throw new JevInputError(`Question "${id}" has an unknown type.`);
    }

    const instructions = typeof entry.instructions === "string" ? entry.instructions.trim() : "";
    if (!instructions) throw new JevInputError(`Question "${id}" needs instructions.`);
    if (instructions.length > 4_000) throw new JevInputError(`Question "${id}" instructions are too long.`);

    const options = readOptions(entry.options, id);
    if (type === "score") {
      if (options.length < 1 || options.length > 10) {
        throw new JevInputError(`Question "${id}" needs 1 to 10 score levels, in order.`);
      }
      questions[id] = {
        type,
        instructions,
        criteria: options.map((option) => option.name),
      };
      continue;
    }

    if (type === "choice") {
      if (options.length < 1) throw new JevInputError(`Question "${id}" needs at least one option.`);
      if (options.length > 30) throw new JevInputError(`Question "${id}" has too many options.`);
      const criteria: Record<string, string> = {};
      for (const option of options) {
        if (option.name in criteria) {
          throw new JevInputError(`Question "${id}" repeats the option "${option.name}".`);
        }
        criteria[option.name] = option.description || option.name;
      }
      questions[id] = { type, instructions, criteria };
      continue;
    }

    questions[id] = { type, instructions };
  }

  return questions;
}

function readOptions(value: unknown, questionId: string): ClientOption[] {
  if (value == null) return [];
  if (!Array.isArray(value)) throw new JevInputError(`Question "${questionId}" options are invalid.`);

  const options: ClientOption[] = [];
  for (const entry of value) {
    if (!isRecord(entry) || typeof entry.name !== "string") {
      throw new JevInputError(`Question "${questionId}" has an invalid option.`);
    }
    const name = entry.name.trim();
    if (!name) continue;
    if (name.length > 200) throw new JevInputError(`An option on "${questionId}" is too long.`);
    if (RESERVED.has(name)) throw new JevInputError(`Option "${name}" is not allowed.`);
    const description = typeof entry.description === "string" ? entry.description.trim() : "";
    if (description.length > 500) throw new JevInputError(`An option on "${questionId}" is too long.`);
    options.push({ name, description });
  }
  return options;
}

function buildImages(value: unknown): ClientImage[] {
  if (value == null) return [];
  if (!Array.isArray(value)) throw new JevInputError("Images must be a list.");
  if (value.length > 6) throw new JevInputError("Upload at most 6 images.");

  const images: ClientImage[] = [];
  const names = new Set<string>();
  for (const entry of value) {
    if (!isRecord(entry)) throw new JevInputError("An image upload is invalid.");
    const name = requireId(entry.name, "Image name");
    if (names.has(name)) throw new JevInputError(`Image name "${name}" is used more than once.`);
    names.add(name);

    const format = entry.format;
    if (format !== "png" && format !== "jpg" && format !== "jpeg") {
      throw new JevInputError(`Image "${name}" must be PNG or JPEG.`);
    }

    if (typeof entry.dataBase64 !== "string") {
      throw new JevInputError(`Image "${name}" is missing its file data.`);
    }
    const dataBase64 = entry.dataBase64.replace(/\s/g, "");
    if (dataBase64.startsWith("data:")) {
      throw new JevInputError(`Image "${name}" should be raw base64, without a data: prefix.`);
    }
    if (dataBase64.length === 0 || dataBase64.length > 8_000_000) {
      throw new JevInputError(`Image "${name}" is empty or too large.`);
    }
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(dataBase64) || dataBase64.length % 4 !== 0) {
      throw new JevInputError(`Image "${name}" is not valid base64.`);
    }
    images.push({ name, format, dataBase64 });
  }
  return images;
}

export function buildSystemOneRequest(input: unknown): {
  payload: Record<string, unknown>;
  useImages: boolean;
} {
  if (!isRecord(input)) throw new JevInputError("Send context, questions, and any images as JSON.");

  const stateText = typeof input.state === "string" ? input.state.trim() : "";
  if (stateText.length > 20_000) throw new JevInputError("Context text is too long.");

  const questions = buildQuestions(input.questions);
  const images = buildImages(input.images);
  const useImages = images.length > 0 || Object.values(questions).some((question) => {
    return isRecord(question) && question.type === "box";
  });

  if (!stateText && images.length === 0) {
    throw new JevInputError("Add context text or at least one image.");
  }

  let state: string | Record<string, string> = stateText;
  const assets: Record<string, unknown> = {};
  if (images.length > 0) {
    const stateObject: Record<string, string> = {};
    if (stateText) stateObject.text = stateText;
    for (const image of images) {
      const assetId = crypto.randomUUID();
      stateObject[image.name] = assetId;
      assets[assetId] = {
        type: "image",
        format: image.format,
        data_base64: image.dataBase64,
      };
    }
    state = stateObject;
  }

  const model = process.env.JEV_MODEL?.trim() || "typesafe/jev-1.14";
  const payload: Record<string, unknown> = { model, state, questions };
  if (images.length > 0) payload.assets = assets;
  return { payload, useImages };
}

function systemOneUrl(): string {
  const openRouter = "https://openrouter.ai/api/v1";
  const base = (
    process.env.JEV_BASE_URL?.trim() ||
    (process.env.JEV_API_KEY?.trim()
      ? openRouter
      : process.env.LITELLM_BASE_URL?.trim() || "https://imllm.intermesh.net/v1")
  ).replace(/\/$/, "");
  return base.endsWith("/systemone") ? base : `${base}/systemone`;
}

function gatewayKey(): string {
  const key = process.env.JEV_API_KEY?.trim() || process.env.LITELLM_API_KEY?.trim();
  if (!key) {
    throw new JevConfigError("Set JEV_API_KEY or LITELLM_API_KEY in .env before asking JEV.");
  }
  return key;
}

function upstreamMessage(status: number, body: unknown): string {
  if (status === 401 || status === 403) return "The gateway rejected the API key.";
  if (typeof body === "string" && body.trim()) return body.trim().slice(0, 500);
  if (!isRecord(body)) return "The model gateway returned an unexpected response.";
  if (typeof body.detail === "string") return body.detail;
  if (Array.isArray(body.detail)) {
    return body.detail
      .map((item) => {
        if (!isRecord(item)) return "";
        const where = Array.isArray(item.loc) ? item.loc.join(".") : "";
        const message = typeof item.msg === "string" ? item.msg : "";
        return [where, message].filter(Boolean).join(": ");
      })
      .filter(Boolean)
      .join("\n");
  }
  if (isRecord(body.error) && typeof body.error.message === "string") return body.error.message;
  return "The model gateway rejected the request.";
}

export async function askJev(input: unknown): Promise<{ status: number; body: unknown }> {
  const { payload, useImages } = buildSystemOneRequest(input);
  const headers: Record<string, string> = {
    Authorization: `Bearer ${gatewayKey()}`,
    "Content-Type": "application/json",
  };
  if (useImages) headers["TypeSafe-Danger-Zone-Images"] = "true";

  let response: Response;
  try {
    response = await fetch(systemOneUrl(), {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      redirect: "manual",
      signal: AbortSignal.timeout(120_000),
    });
  } catch {
    return { status: 502, body: { error: "Could not reach the model gateway." } };
  }

  if (response.status >= 300 && response.status < 400) {
    return { status: 502, body: { error: "The model gateway redirected the request." } };
  }

  const text = await response.text();
  let body: unknown = text;
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    body = text.slice(0, 500);
  }

  if (!response.ok) {
    return { status: response.status, body: { error: upstreamMessage(response.status, body) } };
  }

  return { status: 200, body };
}
