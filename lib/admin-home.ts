// Typed client for the admin home-page copy editor (SCRUM-116).

import { getJSON, sendJSON } from "@/lib/admin-client";
import type { HomeContent } from "@/lib/api";

export { ApiError, UNAUTHORIZED } from "@/lib/admin-client";

export const fetchAdminHome = () => getJSON<HomeContent>("/api/admin/home");

export const updateHome = (input: HomeContent) =>
  sendJSON<HomeContent>("PUT", "/api/admin/home", input);
