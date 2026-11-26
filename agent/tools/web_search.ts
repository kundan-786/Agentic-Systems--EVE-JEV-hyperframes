import { webSearch } from "eve/tools/web_search";

// LiteLLM is a direct provider, so native model web search is unavailable.
// Route search through Exa via the Vercel AI Gateway (requires AI_GATEWAY_API_KEY).
export default webSearch({ provider: "exa" });
