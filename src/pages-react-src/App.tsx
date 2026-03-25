import React from 'react';
import { AppProvider } from '../store/AppContext';
import { NotesPage } from './NotesPage';

export function App() {
    return (
        <AppProvider>
            <NotesPage />
        </AppProvider>
    );
}
