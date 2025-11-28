import { User } from '../types';

const USERS_KEY = 'ecolog-users';
const CURRENT_USER_KEY = 'ecolog-current-user';

export async function getData<T>(key: string, defaultValue: T): Promise<T> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultValue;
    return JSON.parse(raw) as T;
  } catch {
    return defaultValue;
  }
}

export async function saveData<T>(key: string, value: T): Promise<void> {
  localStorage.setItem(key, JSON.stringify(value));
}

export async function getUsers(): Promise<User[]> {
  return await getData<User[]>(USERS_KEY, []);
}

export async function getCurrentUser(): Promise<User | null> {
  return await getData<User | null>(CURRENT_USER_KEY, null);
}

export async function loginUser(matricula: string): Promise<User | null> {
  const users = await getUsers();
  let user = users.find(u => u.matricula === matricula) || null;
  if (!user) {
    user = {
      id: `user-${Date.now()}`,
      name: `Usuário ${matricula}`,
      matricula,
      phone: '',
      role: 'Admin',
      sector: 'OpsMind'
    };
    const updated = [user, ...users];
    await saveData(USERS_KEY, updated);
  }
  await saveData(CURRENT_USER_KEY, user);
  return user;
}

export async function logoutUser(): Promise<void> {
  localStorage.removeItem(CURRENT_USER_KEY);
}

export async function addUser(userData: Omit<User, 'id'>): Promise<User[]> {
  const users = await getUsers();
  const newUser: User = { ...userData, id: `user-${Date.now()}` };
  const updated = [newUser, ...users];
  await saveData(USERS_KEY, updated);
  return updated;
}

export async function updateUser(updatedUser: User): Promise<User[]> {
  const users = await getUsers();
  const updated = users.map(u => (u.id === updatedUser.id ? updatedUser : u));
  await saveData(USERS_KEY, updated);
  return updated;
}

export async function deleteUser(userId: string): Promise<User[]> {
  const users = await getUsers();
  const updated = users.filter(u => u.id !== userId);
  await saveData(USERS_KEY, updated);
  return updated;
}

