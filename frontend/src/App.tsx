import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import RoundsList from './pages/RoundsList';
import RoundPage from './pages/RoundPage';
import { UserContext } from './contexts/UserContext';
import { createUser } from './api/users';

function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initUser = async () => {
      let username = localStorage.getItem('username');
      
      if (!username) {
        username = prompt('Введите ваше имя:');
        if (!username) {
          setLoading(false);
          return;
        }
        localStorage.setItem('username', username);
      }

      try {
        const userData = await createUser(username);
        setUser(userData);
      } catch (error) {
        console.error('Error initializing user:', error);
      } finally {
        setLoading(false);
      }
    };

    initUser();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Загрузка...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Необходимо ввести имя пользователя</div>
      </div>
    );
  }

  return (
    <UserContext.Provider value={user}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RoundsList />} />
          <Route path="/round/:id" element={<RoundPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </UserContext.Provider>
  );
}

export default App;

