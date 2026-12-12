// Never substitute a researcher profile or a journal homepage for a paper.
export function articleLink(doi?: string | null): string | undefined {
  const id = doi?.trim().replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i, "");
  if (!id || !/^10\.\d{4,9}\/\S+$/i.test(id)) return undefined;
  return "https://doi.org/" + id.replace(/#/g, "%23").replace(/\?/g, "%3F");
}
