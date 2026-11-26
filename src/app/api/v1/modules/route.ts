import { handleRoute } from "@/lib/errors";
import { publicModules } from "@/lib/modules";

export const GET = handleRoute("GET /api/v1/modules", () => Response.json(publicModules()));
