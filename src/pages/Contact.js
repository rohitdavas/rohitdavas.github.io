import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { PageShell, Eyebrow } from '../components/ui';
import ContactForm from '../components/contact-page/ContactForm';
import MocapStage from '../components/contact-page/MocapStage';
import SocialCards from '../components/contact-page/SocialCards';
import homeContent from '../data/home-content.json';

const Lead = styled.p`
  max-width: 560px;
  font-size: 1.1rem;
  color: ${({ theme }) => theme.textSecondary};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 1.25rem;
  margin-top: 2rem;

  @media (max-width: 820px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const emptyForm = { name: '', email: '', message: '' };
const visitKey = 'contact-visits';

const Contact = () => {
  const [formData, setFormData] = useState(emptyForm);
  const [status, setStatus] = useState({
    submitting: false,
    info: { error: false, msg: null }
  });
  const [focus, setFocus] = useState(-1);
  const [sentAt, setSentAt] = useState(0);
  // The greeting changes as the visitor comes back.
  const [visit] = useState(() => Number(sessionStorage.getItem(visitKey) || 0) + 1);
  useEffect(() => sessionStorage.setItem(visitKey, visit), [visit]);

  const { socialLinks } = homeContent.profile;

  const captured = [
    formData.name.trim() !== '',
    /^\S+@\S+$/.test(formData.email.trim()),
    formData.message.trim() !== ''
  ];
  // How strongly each field lights up the network; a message is at full strength around 80 characters.
  const fill = [
    captured[0] ? 1 : 0,
    captured[1] ? 1 : Math.min(0.5, formData.email.length / 20),
    Math.min(1, formData.message.trim().length / 80)
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setSentAt(0);
    setStatus(prev => ({ ...prev, info: { error: false, msg: null } }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSentAt(0);
    setStatus({ submitting: true, info: { error: false, msg: null } });

    try {
      const response = await fetch('https://formspree.io/f/xqakoary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (response.ok) {
        setStatus({
          submitting: false,
          info: { error: false, msg: 'Thanks for your message and time! I will get back to you soon.' }
        });
        setSentAt(Date.now());
        // Reset form
        setFormData(emptyForm);
      } else {
        setStatus({
          submitting: false,
          info: { error: true, msg: result.error || 'Something went wrong. Please try again.' }
        });
      }
    } catch (error) {
      setStatus({
        submitting: false,
        info: { error: true, msg: 'Network error. Please try again.' }
      });
    }
  };

  return (
    <PageShell>
      <Eyebrow>
        {visit > 1 ? `contact · signal recognised · visit ${visit}` : 'contact · new signal detected'}
      </Eyebrow>
      <h1>Let's build something that sees.</h1>
      <Lead>
        Open to collaborating on innovative ideas and impactful business opportunities.
        Send a message, or find me on the networks below.
      </Lead>

      <Grid>
        <ContactForm
          values={formData}
          captured={captured}
          status={status}
          onChange={handleChange}
          onFocus={setFocus}
          onSubmit={handleSubmit}
        />
        <MocapStage
          values={formData}
          fill={fill}
          focus={focus}
          submitting={status.submitting}
          sentAt={sentAt}
        />
      </Grid>

      <h2>Find me elsewhere</h2>
      <SocialCards links={socialLinks} />
    </PageShell>
  );
};

export default Contact;
