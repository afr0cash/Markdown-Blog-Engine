const markdownInput = document.getElementById('markdownInput');
const previewOutput = document.getElementById('previewOutput');
const toggleThemeBtn = document.getElementById('toggleTheme');
const saveDraftBtn = document.getElementById('saveDraft');
const downloadMarkdownBtn = document.getElementById('downloadMarkdown');
const templateButtons = document.querySelectorAll('.template');

const converter = {
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },
  convert(md) {
    if (!md) return '<p class="placeholder">Start typing to see the preview…</p>';
    const escaped = this.escapeHtml(md);
    return escaped
      .replace(/^###### (.*$)/gim, '<h6>$1</h6>')
      .replace(/^##### (.*$)/gim, '<h5>$1</h5>')
      .replace(/^#### (.*$)/gim, '<h4>$1</h4>')
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/gim, '<em>$1</em>')
      .replace(/`{3}([\s\S]*?)`{3}/gim, '<pre><code>$1</code></pre>')
      .replace(/`([^`]+)`/gim, '<code>$1</code>')
      .replace(/^- (.*$)/gim, '<li>$1</li>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/<li>([\s\S]*?)<\/li>/gim, '<ul><li>$1</li></ul>')
      .replace(/(<ul>)(.+?)(<\/ul>)/gims, (match) => match.replace(/\n/g, ''))
      .replace(/\/blockquote>\s+<\/p>/g, '</blockquote>')
      .replace(/^> (.*$)/gim, '<blockquote>$1</blockquote>')
      .replace(/<\/ul><ul>/g, '')
      .replace(/^---$/gim, '<hr />')
      .replace(/\n/g, '<br />')
      .replace(/<p><\/p>/g, '');
  }
};

function updatePreview() {
  previewOutput.innerHTML = converter.convert(markdownInput.value.trim());
}

markdownInput.addEventListener('input', updatePreview);

const THEME_KEY = 'md-engine-theme';

function toggleTheme() {
  const light = document.body.classList.toggle('light');
  toggleThemeBtn.textContent = light ? 'Enable dark' : 'Enable light';
  localStorage.setItem(THEME_KEY, light ? 'light' : 'dark');
}

toggleThemeBtn.addEventListener('click', toggleTheme);

(function initTheme() {
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === 'light') {
    document.body.classList.add('light');
    toggleThemeBtn.textContent = 'Enable dark';
  }
})();

saveDraftBtn.addEventListener('click', () => {
  saveDraftBtn.textContent = 'Saved!';
  saveDraftBtn.disabled = true;
  setTimeout(() => {
    saveDraftBtn.textContent = 'Save draft';
    saveDraftBtn.disabled = false;
  }, 1600);
});

if (downloadMarkdownBtn) {
  downloadMarkdownBtn.addEventListener('click', () => {
    const blob = new Blob([markdownInput.value], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${document.getElementById('postSlug').value || 'post'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  });
}

const templateMap = {
  release: `# Release notes\n\n## Highlights\n- Feature A\n- Feature B\n\n## Fixes\n- Bug #42\n\n> Summarize the impact here.`,
  guide: `# Step-by-step guide\n\n1. Introduction\n2. Setup\n3. Walkthrough\n\n\n> Tip: Provide code snippets along the way.`,
  interview: `# Interview transcript\n\n**Guest:**\n\n**Highlights**\n- Question\n- Answer\n\n---\n\n> Pull quotes to keep readers engaged.`
};

templateButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const template = templateMap[btn.dataset.template];
    if (!template) return;
    markdownInput.value = template;
    updatePreview();
  });
});

updatePreview();
