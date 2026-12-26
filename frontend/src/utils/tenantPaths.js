import { useParams } from "react-router-dom";

export function useTenantPath() {
  const { tenantSlug, appSlug } = useParams();
  const slug = tenantSlug || "hrms";
  const app = appSlug || "ascentiq-hrms";
  return {
    tenantSlug,
    appSlug,
    base: `/apps/${slug}/${app}`,
    path: (sub = "") =>
      `/apps/${slug}/${app}${sub ? `/${sub.replace(/^\//, "")}` : ""}`,
  };
}
