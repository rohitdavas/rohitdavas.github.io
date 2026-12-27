import React from 'react';
import styled from 'styled-components';

const Section = styled.div`
  margin-bottom: 2.5rem;

  h2 {
    color: ${({ theme }) => theme.heading};
    text-align: center;
    margin-bottom: 1.5rem;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr));
  gap: 1.5rem;
`;

const Card = styled.article`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1.5rem;
  border-radius: 12px;
  background: ${({ theme }) => theme.card};
  border: 1px solid ${({ theme }) => theme.border};
  box-shadow: 0 2px 4px ${({ theme }) => theme.shadow};

  h3 {
    color: ${({ theme }) => theme.heading};
    font-size: 1.15rem;
  }

  p {
    color: ${({ theme }) => theme.text};
    font-size: 0.9rem;
    line-height: 1.6;
  }
`;

const Tags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;

  span {
    color: ${({ theme }) => theme.link};
    border: 1px solid ${({ theme }) => theme.link}30;
    background: ${({ theme }) => theme.link}15;
    border-radius: 15px;
    padding: 0.2rem 0.6rem;
    font-size: 0.75rem;
  }
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-top: auto;

  a {
    color: ${({ theme }) => theme.link};
    font-size: 0.9rem;
    text-decoration: none;
  }

  a.primary {
    background: ${({ theme }) => theme.link};
    color: ${({ theme }) => theme.primary};
    border-radius: 6px;
    padding: 0.45rem 1rem;
    font-weight: 600;
  }
`;

const OpenSourceProjects = ({ title, projects }) => (
  <Section>
    <h2>{title}</h2>
    <Grid>
      {projects.map(({ name, description, tags, tryUrl, tryText, codeUrl }) => (
        <Card key={name}>
          <h3>{name}</h3>
          <p>{description}</p>
          <Tags>
            {tags.map(tag => <span key={tag}>{tag}</span>)}
          </Tags>
          <Actions>
            {tryUrl && (
              <a className="primary" href={tryUrl} target="_blank" rel="noopener noreferrer">{tryText}</a>
            )}
            <a href={codeUrl} target="_blank" rel="noopener noreferrer">
              <i className="fab fa-github"></i> Code
            </a>
          </Actions>
        </Card>
      ))}
    </Grid>
  </Section>
);

export default OpenSourceProjects;
