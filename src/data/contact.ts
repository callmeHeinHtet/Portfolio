export const contactEmail = 'heinhtetsoe1821@gmail.com'
export const githubUrl = 'https://github.com/callmeHeinHtet'
export const linkedinUrl = 'https://www.linkedin.com/in/hein-htet-soe-2015b334b/'
export const himalayasUrl = 'https://himalayas.app/@heinhtetsoe'
const compose = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(contactEmail)}`

// Gmail's signed-out welcome page drops the recipient. Preserve the draft through sign-in.
export const gmailComposeUrl = `https://accounts.google.com/ServiceLogin?service=mail&continue=${encodeURIComponent(compose)}`
