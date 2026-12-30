import type { Article } from "./types";
import { aiFundamentalsArticle } from "./ai-fundamentals";
import { whatsappAssistantsArticle } from "./whatsapp-assistants";
import { aiReadinessArticle } from "./ai-readiness";

export * from "./types";
export * from "./ai-fundamentals";
export * from "./whatsapp-assistants";
export * from "./ai-readiness";

export const articles: Article[] = [aiFundamentalsArticle, whatsappAssistantsArticle, aiReadinessArticle].sort(
  (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
);

export function getArticle(slug: string): Article | undefined {
  return articles.find((article) => article.slug === slug);
}
