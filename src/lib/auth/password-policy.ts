// Password rules shared by the admin UI, the server actions and scripts/admin-bootstrap.mjs.
// Pure, dependency-free TypeScript (erasable syntax only) so Node can import it directly.

export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

// The most common passwords and patterns; anything containing one of these is refused.
const COMMON = [
  "password",
  "passw0rd",
  "1234",
  "123456",
  "12345678",
  "123456789",
  "1234567890",
  "qwerty",
  "qwertyuiop",
  "asdfgh",
  "zxcvbn",
  "111111",
  "000000",
  "abc123",
  "iloveyou",
  "admin",
  "welcome",
  "letmein",
  "monkey",
  "dragon",
  "football",
  "baseball",
  "sunshine",
  "princess",
  "superman",
  "trustno1",
  "changeme",
  "novarox",
  "pakistan",
  "lahore",
];

/** Returns a list of problems; an empty list means the password is acceptable. */
export function checkPassword(password: string, context: { username?: string } = {}): string[] {
  const problems: string[] = [];
  if (password.length < PASSWORD_MIN_LENGTH) {
    problems.push(`Use at least ${PASSWORD_MIN_LENGTH} characters.`);
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    problems.push(`Use at most ${PASSWORD_MAX_LENGTH} characters.`);
  }
  const lower = password.toLowerCase();
  if (COMMON.some((word) => lower.includes(word))) {
    problems.push("Avoid common words and sequences (like “password”, “123456” or the company name).");
  }
  const username = context.username?.toLowerCase();
  if (username && username.length >= 3 && lower.includes(username)) {
    problems.push("Don't include your username.");
  }
  if (/^(.)\1+$/.test(password)) {
    problems.push("Don't repeat a single character.");
  }
  const classes = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((re) => re.test(password)).length;
  if (password.length < 20 && classes < 3) {
    problems.push("Mix at least three of: lower-case, upper-case, numbers, symbols — or use 20+ characters.");
  }
  return problems;
}
