import React from 'react';
import styled from 'styled-components';
import { Panel, Pill, mono } from '../ui';

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const Field = styled.div`
  label {
    display: flex;
    justify-content: space-between;
    font: 12px ${mono};
    color: ${({ theme }) => theme.textSecondary};
    margin-bottom: 0.4rem;
  }

  label span {
    color: ${({ theme }) => theme.accent};
    opacity: ${({ $captured }) => ($captured ? 1 : 0)};
    transition: opacity 0.2s;
  }

  &:focus-within label {
    color: ${({ theme }) => theme.accent};
  }

  @media (prefers-reduced-motion: reduce) {
    * { transition: none !important; }
  }
`;

// Tracking-box corners lock on to the focused field.
const Box = styled.div`
  position: relative;

  input, textarea {
    display: block;
    width: 100%;
    font: inherit;
    font-size: 1rem;
    color: ${({ theme }) => theme.heading};
    background: transparent;
    border: 1px solid ${({ theme }) => theme.border};
    border-radius: 8px;
    padding: 0.75rem 0.9rem;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
  }

  textarea {
    min-height: 150px;
    resize: vertical;
  }

  input:focus, textarea:focus {
    border-color: ${({ theme }) => theme.accent};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.border};
  }

  &::before, &::after {
    content: '';
    position: absolute;
    width: 14px;
    height: 14px;
    border: 2px solid ${({ theme }) => theme.accent};
    pointer-events: none;
    opacity: 0;
    transition: all 0.25s;
  }

  &::before { top: -12px; left: -12px; border-width: 2px 0 0 2px; }
  &::after { bottom: -12px; right: -12px; border-width: 0 2px 2px 0; }
  &:focus-within::before { opacity: 1; top: -5px; left: -5px; }
  &:focus-within::after { opacity: 1; bottom: -5px; right: -5px; }

  @media (prefers-reduced-motion: reduce) {
    &::before, &::after { transition: none; }
  }
`;

const Submit = styled(Pill).attrs({ as: 'button', type: 'submit', $solid: true })`
  padding: 0.75rem;
  font-size: 1rem;

  &:disabled {
    opacity: 0.6;
    cursor: progress;
  }
`;

const Status = styled.div`
  padding: 0.9rem;
  border-radius: 10px;
  text-align: center;
  border: 1px solid currentColor;
  color: ${({ theme, $error }) => {
    if (!$error) return theme.accent;
    return theme.mode === 'light' ? '#b3261e' : '#ff8a80';
  }};
`;

const fields = [
  { name: 'name', label: 'Name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'message', label: 'Message' }
];

const ContactForm = ({ values, captured, status, onChange, onFocus, onSubmit }) => (
  <Panel>
    <Form onSubmit={onSubmit}>
      {fields.map(({ name, label, type, autoComplete }, i) => {
        const Control = name === 'message' ? 'textarea' : 'input';
        return (
          <Field key={name} $captured={captured[i]}>
            <label htmlFor={name}>
              {label} <span aria-hidden="true">✓ captured</span>
            </label>
            <Box>
              <Control
                id={name}
                name={name}
                type={type}
                autoComplete={autoComplete}
                value={values[name]}
                onChange={onChange}
                onFocus={() => onFocus(i)}
                onBlur={() => onFocus(-1)}
                required
              />
            </Box>
          </Field>
        );
      })}
      <Submit disabled={status.submitting}>
        {status.submitting ? 'Sending...' : 'Send Message'}
      </Submit>
      {status.info.msg && (
        <Status $error={status.info.error} role={status.info.error ? 'alert' : 'status'}>
          {status.info.msg}
        </Status>
      )}
    </Form>
  </Panel>
);

export default ContactForm;
