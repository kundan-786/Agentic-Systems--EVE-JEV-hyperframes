import { defineChannel, GET, POST } from "eve/channels";
import { askJev, JevConfigError, JevInputError } from "../lib/jev.js";
import { jevPageHtml } from "../lib/jev-page.js";

export default defineChannel({
  routes: [
    GET("/jev", async () => {
      return new Response(jevPageHtml, {
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "no-store",
        },
      });
    }),
    POST("/jev/ask", async (request) => {
      let input: unknown;
      try {
        input = await request.json();
      } catch {
        return Response.json({ error: "Send a JSON body." }, { status: 400 });
      }

      try {
        const result = await askJev(input);
        return Response.json(result.body, { status: result.status });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Could not ask JEV.";
        const status = error instanceof JevInputError ? 400 : error instanceof JevConfigError ? 500 : 500;
        return Response.json({ error: message }, { status });
      }
    }),
  ],
});
