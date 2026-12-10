declare module "sanitize-html" {
  function sanitizeHtml(
    dirty: string,
    options?: {
      allowedTags?: string[] | false;
      allowedAttributes?: Record<string, string[] | boolean> | false;
      allowedSchemes?: string[];
      [key: string]: unknown;
    }
  ): string;
  export = sanitizeHtml;
}
