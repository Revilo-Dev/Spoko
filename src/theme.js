import site from './content/site.json';

const root = document.documentElement.style;
root.setProperty('--primary', site.primary);
root.setProperty('--background', site.background);
root.setProperty('--text', site.text);
