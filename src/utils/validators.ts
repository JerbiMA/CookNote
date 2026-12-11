export function validateEmail(email: string): string | null {
  const normalizedEmail = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ? null
    : 'Saisissez une adresse e-mail valide.';
}

export function validatePassword(password: string): string | null {
  return password.length >= 8
    ? null
    : 'Le mot de passe doit contenir au moins 8 caractères.';
}

export function validatePasswordConfirmation(
  password: string,
  confirmation: string,
): string | null {
  return password === confirmation ? null : 'Les mots de passe ne correspondent pas.';
}
