
import { useState, useEffect } from 'react';
import { User, Property, Inquiry, UserRole, PropertyStatus } from './types';
import { INITIAL_USERS, INITIAL_PROPERTIES } from './constants';

const STORE_KEY = 'estateflow_db_v1';

interface DBState {
  users: User[];
  properties: Property[];
  inquiries: Inquiry[];
  currentUser: User | null;
}

export function useStore() {
  const [state, setState] = useState<DBState>(() => {
    const saved = localStorage.getItem(STORE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
    return {
      users: INITIAL_USERS as any,
      properties: INITIAL_PROPERTIES as any,
      inquiries: [],
      currentUser: null,
    };
  });

  useEffect(() => {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  }, [state]);

  const login = (email: string, role: UserRole) => {
    const user = state.users.find(u => u.email === email && u.role === role);
    if (user) {
      setState(prev => ({ ...prev, currentUser: user }));
      return true;
    }
    return false;
  };

  const logout = () => {
    setState(prev => ({ ...prev, currentUser: null }));
  };

  const register = (name: string, email: string, role: UserRole) => {
    const newUser: User = {
      id: `u${Date.now()}`,
      name,
      email,
      role,
      createdAt: new Date().toISOString(),
    };
    setState(prev => ({ ...prev, users: [...prev.users, newUser], currentUser: newUser }));
  };

  const addProperty = (property: Omit<Property, 'id' | 'createdAt' | 'status' | 'ownerId' | 'ownerName'>) => {
    if (!state.currentUser) return;
    const newProp: Property = {
      ...property,
      id: `p${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: state.currentUser.role === UserRole.ADMIN ? PropertyStatus.APPROVED : PropertyStatus.PENDING,
      ownerId: state.currentUser.id,
      ownerName: state.currentUser.name,
    };
    setState(prev => ({ ...prev, properties: [...prev.properties, newProp] }));
  };

  const updatePropertyStatus = (id: string, status: PropertyStatus) => {
    setState(prev => ({
      ...prev,
      properties: prev.properties.map(p => p.id === id ? { ...p, status } : p)
    }));
  };

  const deleteProperty = (id: string) => {
    setState(prev => ({
      ...prev,
      properties: prev.properties.filter(p => p.id !== id)
    }));
  };

  const addInquiry = (propertyId: string, message: string) => {
    if (!state.currentUser) return;
    const newInquiry: Inquiry = {
      id: `i${Date.now()}`,
      propertyId,
      userId: state.currentUser.id,
      userName: state.currentUser.name,
      message,
      createdAt: new Date().toISOString(),
    };
    setState(prev => ({ ...prev, inquiries: [...prev.inquiries, newInquiry] }));
  };

  const deleteUser = (id: string) => {
    setState(prev => ({
      ...prev,
      users: prev.users.filter(u => u.id !== id)
    }));
  };

  return {
    ...state,
    login,
    logout,
    register,
    addProperty,
    updatePropertyStatus,
    deleteProperty,
    addInquiry,
    deleteUser,
  };
}
