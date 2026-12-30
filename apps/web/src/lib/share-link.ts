/**
 * Shared links carry the calculator inputs as `#p=<base64url JSON>`. Browsers
 * never send the part after `#`, so the inputs stay out of the request and of
 * any server log. Links copied before this change use `?p=` and still open.
 */
export function sharedParam(): string | null {
  const { hash, search } = window.location;
  return (
    new URLSearchParams(hash.slice(1)).get("p") ??
    new URLSearchParams(search).get("p")
  );
}

/** The same URL (absolute or relative) without the shared inputs. */
export function withoutSharedInputs(url: string): string {
  const [beforeHash = "", ...hash] = url.split("#");
  const [path, ...query] = beforeHash.split("?");
  const drop = (part: string) =>
    part.split("&").filter((pair) => !pair.startsWith("p=")).join("&");
  const search = drop(query.join("?"));
  const fragment = drop(hash.join("#"));
  return path + (search && `?${search}`) + (fragment && `#${fragment}`);
}
