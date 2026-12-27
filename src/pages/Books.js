import React, { useEffect, useMemo, useState } from 'react';
import styled from 'styled-components';
import { Eyebrow, PageShell, Pill } from '../components/ui';
import CarriedStack from '../components/books-page/CarriedStack';
import ForwardPass from '../components/books-page/ForwardPass';

// The list lives in public/books.txt; the page is drawn from it.
const goodreads = 'https://www.goodreads.com/user/show/147737126-rohit-davas';

const parseBooks = text => {
  const shelves = { reading: [], read: [] };
  let shelf = null;
  text.split('\n').map(line => line.trim()).forEach(line => {
    if (line.startsWith('## ')) shelf = /reading/i.test(line) ? shelves.reading : shelves.read;
    else if (line && !line.startsWith('#') && shelf) {
      const [title, author = '', stars = ''] = line.split('|').map(part => part.trim());
      shelf.push({ title, author, stars: Math.min(5, parseInt(stars, 10) || 0), open: shelf === shelves.reading });
    }
  });
  return shelves;
};

const Lead = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  font-size: 1.1rem;
  max-width: 560px;
  margin-bottom: 1.25rem;
`;

const Books = () => {
  const [shelves, setShelves] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch(`${process.env.PUBLIC_URL}/books.txt`)
      .then(response => (response.ok ? response.text() : Promise.reject(response.status)))
      .then(text => setShelves(parseBooks(text)))
      .catch(() => setFailed(true));
  }, []);

  // open books first
  const books = useMemo(() => (shelves ? [...shelves.reading, ...shelves.read] : []), [shelves]);

  return (
    <PageShell>
      <Eyebrow>books{shelves && ` · ${shelves.read.length} read · ${shelves.reading.length} open`}</Eyebrow>
      <h1>What goes in, what comes out.</h1>
      <Lead>Authors are the input layer, my rating is the output. Each book is one connection.</Lead>
      <Pill href={goodreads} target="_blank" rel="noopener noreferrer">Follow on Goodreads</Pill>
      {failed && <p role="alert">The book list did not load. It is on Goodreads too.</p>}
      {shelves?.reading.length > 0 && (
        <>
          <h2>In hand now</h2>
          <CarriedStack books={shelves.reading} />
        </>
      )}
      {books.length > 0 && (
        <>
          <h2>The network</h2>
          <ForwardPass books={books} />
        </>
      )}
    </PageShell>
  );
};

export default Books;
