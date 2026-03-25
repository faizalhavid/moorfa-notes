export function toAiFriendlyMarkdown(content: string): string {
  return content
    .split('\n')
    .map((line) => {
      if (/^\s{0,3}(#{1,6}|\d+\.|[-*+] |> |```|\$\$|\[.+\]\(.+\)|!\[.*\]\(.+\))/.test(line)) {
        return line;
      }

      if (line.startsWith('Title: ')) return `# ${line.slice(7).trim()}`;
      if (line.startsWith('Section: ')) return `## ${line.slice(9).trim()}`;
      if (line.startsWith('Subsection: ')) return `### ${line.slice(12).trim()}`;
      if (line.startsWith('Quote: ')) return `> ${line.slice(7).trim()}`;
      if (line.startsWith('• ')) return `- ${line.slice(2).trim()}`;
      if (/^\d+\)\s/.test(line)) return line.replace(/^(\d+)\)\s/, '$1. ');
      if (/^\[( |x|X)\]\s/.test(line)) return `- ${line}`;
      if (line.trim() === '────────') return '---';
      if (line.startsWith('Formula: ')) return `$$${line.slice(9).trim()}$$`;
      if (line.startsWith('Image: ')) {
        const url = line.slice(7).trim();
        return url ? `![image](${url})` : line;
      }
      if (line.startsWith('Link: ')) {
        const url = line.slice(6).trim();
        return url ? `[link](${url})` : line;
      }
      return line;
    })
    .join('\n');
}
