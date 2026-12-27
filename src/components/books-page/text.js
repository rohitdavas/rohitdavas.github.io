// Labels for the network and the stack: subtitles and series notes are left off.
export const shortTitle = (title, max) => {
  const main = title.split(':')[0].replace(/\s*\(.*\)/, '');
  return main.length > max ? `${main.slice(0, max - 1).trimEnd()}…` : main;
};

export const surname = name => (name.startsWith('Dalai Lama') ? 'Dalai Lama' : name.split(' ').pop());

export const stars = book => '★'.repeat(book.stars);
