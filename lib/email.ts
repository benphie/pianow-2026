// Sends email from a Gmail account using an app password

import nodemailer from 'nodemailer'

function gmailSettings() {
  const user = process.env.GMAIL_USER?.trim()
  // Google shows app passwords in groups of four letters; the spaces aren't part of it
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, '')
  return user && pass ? { user, pass } : null
}

export function isEmailConfigured(): boolean {
  return gmailSettings() !== null
}

export async function sendPasswordResetEmail(to: string, name: string, link: string): Promise<void> {
  const settings = gmailSettings()
  if (!settings) throw new Error('Email is not set up: GMAIL_USER and GMAIL_APP_PASSWORD are needed')

  const transport = nodemailer.createTransport({ service: 'gmail', auth: settings })
  const greeting = name ? `Hi ${name},` : 'Hi,'

  await transport.sendMail({
    from: { name: 'Pianow', address: settings.user },
    to,
    subject: 'Reset your Pianow password',
    text: [
      greeting,
      '',
      'Someone asked to reset the password for your Pianow account. To choose a new one, open this link:',
      '',
      link,
      '',
      'The link works once and stops working after 1 hour.',
      "If you didn't ask for this, ignore this email. Your password stays the same.",
    ].join('\n'),
    html: `<p>${escapeHtml(greeting)}</p>
<p>Someone asked to reset the password for your Pianow account. To choose a new one, open this link:</p>
<p><a href="${escapeHtml(link)}">Reset my password</a></p>
<p>The link works once and stops working after 1 hour.</p>
<p>If you didn't ask for this, ignore this email. Your password stays the same.</p>`,
  })
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`)
}

// A short message about a lesson, with a link to the page where it can be seen
export async function sendNoticeEmail(notice: { to: string; subject: string; lines: string[]; link: string }): Promise<void> {
  const settings = gmailSettings()
  if (!settings) throw new Error('Email is not set up: GMAIL_USER and GMAIL_APP_PASSWORD are needed')

  const transport = nodemailer.createTransport({ service: 'gmail', auth: settings })
  await transport.sendMail({
    from: { name: 'Pianow', address: settings.user },
    to: notice.to,
    subject: notice.subject,
    text: [...notice.lines, '', notice.link].join('\n'),
    html: `${notice.lines.map(line => `<p>${escapeHtml(line)}</p>`).join('\n')}
<p><a href="${escapeHtml(notice.link)}">Open Pianow</a></p>`,
  })
}
