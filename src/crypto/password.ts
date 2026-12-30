export interface PasswordAnalysis {
  length: number;
  entropyBits: number;
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  crackTime: string;
  checks: {
    minLength: boolean;
    hasLower: boolean;
    hasUpper: boolean;
    hasDigit: boolean;
    hasSymbol: boolean;
    noCommonPattern: boolean;
  };
}

export interface GeneratorOptions {
  length: number;
  upper: boolean;
  lower: boolean;
  digits: boolean;
  symbols: boolean;
}

const COMMON_PATTERNS = ['1234', 'password', 'qwerty', 'admin', 'letmein', '1111', 'abcd'];

export function calculateEntropy(password: string): number {
  if (!password) return 0;

  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/\d/.test(password)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(password)) pool += 32;

  if (pool === 0) return 0;
  return Number((password.length * Math.log2(pool)).toFixed(1));
}

export function estimateCrackTime(entropyBits: number): string {
  if (entropyBits <= 0) return 'Instant';
  // Assume 1e10 guesses/sec offline GPU array
  const guesses = Math.pow(2, entropyBits) / 2;
  const seconds = guesses / 1e10;

  if (seconds < 1) return 'Less than 1 second';
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  const years = seconds / 31536000;
  if (years > 1e9) return 'Billions of years';
  if (years > 1e6) return `${Math.round(years / 1e6)}M years`;
  if (years > 1e3) return `${Math.round(years / 1e3)}K years`;
  return `${Math.round(years)} years`;
}

export function analyzePassword(password: string): PasswordAnalysis {
  const lower = password.toLowerCase();
  const checks = {
    minLength: password.length >= 12,
    hasLower: /[a-z]/.test(password),
    hasUpper: /[A-Z]/.test(password),
    hasDigit: /\d/.test(password),
    hasSymbol: /[^a-zA-Z0-9]/.test(password),
    noCommonPattern: password.length > 0 && !COMMON_PATTERNS.some((p) => lower.includes(p)),
  };

  const entropyBits = calculateEntropy(password);
  let score: 0 | 1 | 2 | 3 | 4 = 0;

  if (password.length > 0) {
    if (entropyBits < 36) score = 1;
    else if (entropyBits < 55) score = 2;
    else if (entropyBits < 75) score = 3;
    else score = 4;

    if (!checks.noCommonPattern && score > 1) {
      score = (score - 1) as 0 | 1 | 2 | 3 | 4;
    }
  }

  const labels = ['Empty', 'Weak', 'Fair', 'Strong', 'Very Strong'];

  return {
    length: password.length,
    entropyBits,
    score,
    label: labels[score],
    crackTime: estimateCrackTime(entropyBits),
    checks,
  };
}

export function generateSecurePassword(options: GeneratorOptions): string {
  let charset = '';
  if (options.lower) charset += 'abcdefghijklmnopqrstuvwxyz';
  if (options.upper) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (options.digits) charset += '0123456789';
  if (options.symbols) charset += '!@#$%^&*()-_=+[]{}';

  if (!charset) {
    charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  }

  const length = Math.max(4, Math.min(64, options.length));
  const randomValues = new Uint32Array(length);
  crypto.getRandomValues(randomValues);

  let result = '';
  for (let i = 0; i < length; i++) {
    result += charset[randomValues[i] % charset.length];
  }
  return result;
}
