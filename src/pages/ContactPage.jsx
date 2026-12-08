import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { FAQ_ITEMS } from '../data/seedData';
import { Icon } from '../components/Icon';

const initialContactForm = {
  name: '',
  email: '',
  topic: 'Financial Planning Question',
  priority: 'Standard',
  message: '',
  newsletter: true
};

export function ContactPage() {
  const { state, dispatch, notify } = useFinance();
  const [form, setForm] = useState(initialContactForm);
  const [errors, setErrors] = useState({});
  const [submittedTicket, setSubmittedTicket] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.message.trim().length < 10) {
      next.message = 'Please write at least 10 characters in your message.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const ticket = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      message: form.message.trim(),
      refCode: `SPF-${Math.floor(1000 + Math.random() * 9000)}`
    };
    dispatch({ type: 'ADD_INQUIRY', payload: ticket });
    setSubmittedTicket(ticket);
    setForm(initialContactForm);
    setErrors({});
    notify(`Message received (Ref: ${ticket.refCode})`);
  };

  return (
    <div className="page-stack">
      <div className="page-header-bar">
        <div>
          <span className="section-kicker">Support & Feedback</span>
          <h1 className="page-title">Contact Us</h1>
        </div>
      </div>

      <div className="contact-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h2>Send a Message</h2>
              <p className="muted-text">
                Questions about budgeting workflows, feature ideas, or feedback? Reach out below.
              </p>
            </div>
          </div>

          {submittedTicket && (
            <div className="success-callout" role="status">
              <div className="success-callout-head">
                <Icon name="check" size={18} />
                <strong>Thank you, {submittedTicket.name}! Your inquiry is logged.</strong>
              </div>
              <p className="muted-text">
                Reference <strong className="mono">{submittedTicket.refCode}</strong> under topic “
                {submittedTicket.topic}”. We will reply to {submittedTicket.email}.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-stack" noValidate>
            <div className="form-row-2">
              <div className="form-field">
                <label htmlFor="contact-name">Full Name</label>
                <input
                  id="contact-name"
                  type="text"
                  className={`input-control ${errors.name ? 'has-error' : ''}`}
                  placeholder="Alex Morgan"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="contact-email">Email Address</label>
                <input
                  id="contact-email"
                  type="email"
                  className={`input-control ${errors.email ? 'has-error' : ''}`}
                  placeholder="alex@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>
            </div>

            <div className="form-row-2">
              <div className="form-field">
                <label htmlFor="contact-topic">Topic</label>
                <select
                  id="contact-topic"
                  className="input-control"
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                >
                  <option value="Financial Planning Question">Financial Planning Question</option>
                  <option value="Feature Request">Feature Request</option>
                  <option value="Bug Report">Bug Report</option>
                  <option value="Account & Data Export">Account & Data Export</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="contact-priority">Urgency</label>
                <select
                  id="contact-priority"
                  className="input-control"
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                >
                  <option value="Standard">Standard (24h)</option>
                  <option value="High">High Priority</option>
                  <option value="Feedback">General Feedback</option>
                </select>
              </div>
            </div>

            <div className="form-field">
              <div className="label-between">
                <label htmlFor="contact-message">Message</label>
                <small className="muted-text mono">{form.message.length} / 500</small>
              </div>
              <textarea
                id="contact-message"
                rows="4"
                maxLength={500}
                className={`input-control textarea-control ${errors.message ? 'has-error' : ''}`}
                placeholder="Tell us how we can help you plan smarter..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
              {errors.message && <span className="field-error">{errors.message}</span>}
            </div>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={form.newsletter}
                onChange={(e) => setForm({ ...form, newsletter: e.target.checked })}
              />
              <span>Send me monthly personal finance tips & template updates</span>
            </label>

            <button type="submit" className="btn btn-primary btn-lg">
              <Icon name="mail" size={17} />
              <span>Send Message</span>
            </button>
          </form>
        </section>

        <aside className="contact-sidebar">
          <div className="card">
            <h2>Direct Support Channels</h2>
            <ul className="contact-info-list">
              <li>
                <span className="kpi-icon-badge is-primary">
                  <Icon name="mail" size={16} />
                </span>
                <div>
                  <strong>Support Email</strong>
                  <p className="muted-text">hello@smartfinanceplanner.app</p>
                </div>
              </li>
              <li>
                <span className="kpi-icon-badge is-income">
                  <Icon name="shield" size={16} />
                </span>
                <div>
                  <strong>Privacy Commitment</strong>
                  <p className="muted-text">Local-first architecture — your numbers stay yours.</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="card">
            <h2>Frequently Asked Questions</h2>
            <div className="faq-list">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="faq-item">
                    <button
                      type="button"
                      className="faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    >
                      <span>{item.q}</span>
                      <Icon
                        name="chevronDown"
                        size={16}
                        className={`faq-chevron ${isOpen ? 'is-rotated' : ''}`}
                      />
                    </button>
                    {isOpen && <p className="faq-answer muted-text">{item.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>

          {(state.inquiries || []).length > 0 && (
            <div className="card">
              <h2>Your Recent Submissions</h2>
              <ul className="inquiry-history-list">
                {state.inquiries.slice(0, 3).map((inq) => (
                  <li key={inq.id} className="inquiry-row">
                    <div>
                      <strong>{inq.topic}</strong>
                      <p className="muted-text">{inq.message}</p>
                    </div>
                    <span className="badge badge-success mono">{inq.refCode}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
