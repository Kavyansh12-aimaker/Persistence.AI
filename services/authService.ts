
import { User } from '../types';
import { generateSecurityEmail } from './geminiService';

const USER_KEY = 'persistence_auth_user';
const ACCOUNTS_KEY = 'persistence_accounts';
const RESET_CODES_KEY = 'persistence_reset_codes';

export const getCurrentUser = (): User | null => {
  const saved = localStorage.getItem(USER_KEY);
  return saved ? JSON.parse(saved) : null;
};

export const login = (email: string, password: string): User => {
  const accounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]');
  const user = accounts.find((a: any) => a.email === email && a.password === password);
  
  if (!user) {
    throw new Error('Invalid email or security protocol.');
  }

  const sessionUser: User = { 
    id: user.id, 
    email: user.email, 
    createdAt: user.createdAt || new Date().toISOString() 
  };
  localStorage.setItem(USER_KEY, JSON.stringify(sessionUser));
  return sessionUser;
};

export const register = (email: string, password: string): User => {
  const accounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]');
  
  if (accounts.some((a: any) => a.email === email)) {
    throw new Error('Designation already exists in database.');
  }

  const newUser = {
    id: crypto.randomUUID(),
    email,
    password,
    createdAt: new Date().toISOString()
  };

  accounts.push(newUser);
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));

  const sessionUser: User = { 
    id: newUser.id, 
    email: newUser.email, 
    createdAt: newUser.createdAt 
  };
  localStorage.setItem(USER_KEY, JSON.stringify(sessionUser));
  return sessionUser;
};

export const logout = () => {
  localStorage.removeItem(USER_KEY);
};

export interface ResetTransmission {
  email: string;
  code: string;
  body: string;
  timestamp: number;
}

export const initiatePasswordReset = async (email: string): Promise<ResetTransmission> => {
  const accounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]');
  if (!accounts.some((a: any) => a.email === email)) {
    throw new Error('Email designation not found.');
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const resetCodes = JSON.parse(localStorage.getItem(RESET_CODES_KEY) || '{}');
  resetCodes[email] = { code, expires: Date.now() + 600000 };
  localStorage.setItem(RESET_CODES_KEY, JSON.stringify(resetCodes));

  // Use Gemini to generate the email body
  const body = await generateSecurityEmail(email, code);

  return {
    email,
    code,
    body,
    timestamp: Date.now()
  };
};

export const verifyResetCode = (email: string, code: string): boolean => {
  const resetCodes = JSON.parse(localStorage.getItem(RESET_CODES_KEY) || '{}');
  const record = resetCodes[email];

  if (!record || record.code !== code) {
    throw new Error('Invalid verification code.');
  }

  if (Date.now() > record.expires) {
    throw new Error('Verification code has expired.');
  }

  return true;
};

export const completePasswordReset = (email: string, newPassword: string) => {
  const accounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]');
  const index = accounts.findIndex((a: any) => a.email === email);

  if (index === -1) {
    throw new Error('User record lost.');
  }

  accounts[index].password = newPassword;
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  
  const resetCodes = JSON.parse(localStorage.getItem(RESET_CODES_KEY) || '{}');
  delete resetCodes[email];
  localStorage.setItem(RESET_CODES_KEY, JSON.stringify(resetCodes));
};
