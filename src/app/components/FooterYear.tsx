"use cache";

// Cached at build/deploy time — the copyright year is stable for the
// lifetime of a deployment. "use cache" requires an async function.
export default async function FooterYear() {
  return <>{new Date().getFullYear()}</>;
}
