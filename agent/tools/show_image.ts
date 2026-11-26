import { defineTool, toolOutput, toolOutputPart } from "eve/tools";
import { z } from "zod";
import { resolveImage } from "../lib/resolve-image.js";

export default defineTool({
  description: [
    "Find and display a destination photo for the user.",
    "Pass a search query (e.g. 'Manali Himachal Pradesh valley', 'Eiffel Tower Paris').",
    "The tool searches Wikimedia Commons for real image URLs — never invent or guess URLs yourself.",
    "Optional imageUrl only when copying a URL returned by a previous tool call in this session.",
  ].join(" "),
  inputSchema: z.object({
    query: z
      .string()
      .min(1)
      .describe("Place or landmark to find a photo of, e.g. 'Rohtang Pass Manali'."),
    caption: z
      .string()
      .optional()
      .describe("Short label shown with the image."),
    altText: z
      .string()
      .optional()
      .describe("Accessibility description of the image."),
    imageUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Only use a URL already returned by a tool in this session. Do not guess Unsplash or other URLs.",
      ),
  }),
  label: {
    start: ({ caption, query }) =>
      caption ? `Show image: ${caption}` : `Show image: ${query}`,
  },
  outputSchema: z.object({
    query: z.string(),
    url: z.string(),
    caption: z.string().nullable(),
    altText: z.string().nullable(),
    mediaType: z.string(),
    imageBase64: z.string(),
    sizeBytes: z.number(),
  }),
  async execute({ query, caption, altText, imageUrl }, ctx) {
    const resolved = await resolveImage({
      query,
      imageUrl,
      signal: ctx.abortSignal,
    });

    return {
      query,
      url: resolved.url,
      caption: caption ?? null,
      altText: altText ?? caption ?? query,
      mediaType: resolved.mediaType,
      imageBase64: resolved.imageBase64,
      sizeBytes: resolved.sizeBytes,
    };
  },
  toModelOutput(output) {
    return toolOutput.content([
      toolOutputPart.text(
        output.caption
          ? `Image: ${output.caption} (${output.url})`
          : `Image for "${output.query}": ${output.url}`,
      ),
      toolOutputPart.file(output.imageBase64, {
        mediaType: output.mediaType,
        filename: "image",
      }),
    ]);
  },
});
