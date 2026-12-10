declare module "isomorphic-dompurify" {
  interface DOMPurifyConfig {
    ALLOWED_TAGS?: string[];
    ALLOWED_ATTR?: string[];
    ALLOWED_URI_REGEXP?: RegExp;
    [key: string]: unknown;
  }

  interface DOMPurifyInstance {
    sanitize(dirty: string, config?: DOMPurifyConfig): string;
  }

  const DOMPurify: DOMPurifyInstance;
  export default DOMPurify;
}
