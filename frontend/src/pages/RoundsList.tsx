import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { UserContext } from '../contexts/UserContext';
import { getRounds, createRound } from '../api/rounds';
import { io } from 'socket.io-client';

interface Round {
  id: string;
  startDate: string;
  endDate: string;
  status: 'cooldown' | 'active' | 'finished';
  totalScore: number;
  winner: { username: string; score: number } | null;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function RoundsList() {
  const user = useContext(UserContext);
  const navigate = useNavigate();
  const [rounds, setRounds] = useState<Round[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadRounds = async () => {
      try {
        const data = await getRounds();
        setRounds(data);
      } catch (error) {
        console.error('Error loading rounds:', error);
      } finally {
        setLoading(false);
      }
    };

    loadRounds();

    const socket = io(API_URL);
    socket.on('rounds:update', () => {
      loadRounds();
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleCreateRound = async () => {
    if (!user || user.role !== 'ADMIN') {
      alert('Только админ может создавать раунды');
      return;
    }

    try {
      const newRound = await createRound(user.id);
      navigate(`/round/${newRound.id}`);
    } catch (error: any) {
      alert(error.response?.data?.message || 'Ошибка при создании раунда');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'cooldown':
        return 'Cooldown';
      case 'active':
        return 'Активен';
      case 'finished':
        return 'Завершен';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Раунды</h1>
          <div className="flex items-center gap-4">
            <span className="text-lg">Игрок: {user?.username}</span>
            {user?.role === 'ADMIN' && (
              <button
                onClick={handleCreateRound}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                Создать раунд
              </button>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {rounds.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              Нет раундов. {user?.role === 'ADMIN' && 'Создайте первый раунд!'}
            </div>
          ) : (
            rounds.map((round) => (
              <div
                key={round.id}
                className="bg-gray-800 rounded-lg p-6 border border-gray-700 hover:border-gray-600 transition-colors cursor-pointer"
                onClick={() => navigate(`/round/${round.id}`)}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="text-sm text-gray-400 mb-1">Round ID: {round.id}</div>
                    <div className="text-sm">
                      <div>Start: {formatDate(round.startDate)}</div>
                      <div>End: {formatDate(round.endDate)}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-semibold mb-2">
                      Статус: {getStatusText(round.status)}
                    </div>
                    {round.status === 'finished' && round.winner && (
                      <div className="text-sm text-yellow-400">
                        Победитель: {round.winner.username} ({round.winner.score} очков)
                      </div>
                    )}
                  </div>
                </div>
                <div className="border-t border-gray-700 pt-4">
                  <div className="text-sm text-gray-400">
                    Всегоо очков: {round.totalScore}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

