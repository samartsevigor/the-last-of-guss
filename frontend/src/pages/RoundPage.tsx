import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { UserContext } from '../contexts/UserContext';
import { getRound } from '../api/rounds';
import { tap, getStats } from '../api/taps';
import { io, Socket } from 'socket.io-client';
import Lottie from 'lottie-react';
import gooseAnimation from '../../assets/goose.json';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface RoundData {
  id: string;
  startDate: string;
  endDate: string;
  status: 'cooldown' | 'active' | 'finished';
  totalScore: number;
  winner: { username: string; score: number } | null;
  userStats: Array<{ userId: string; taps: number; score: number; username: string }>;
}

export default function RoundPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useContext(UserContext);
  const [round, setRound] = useState<RoundData | null>(null);
  const [myStats, setMyStats] = useState({ taps: 0, score: 0 });
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [tapping, setTapping] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!id || !user) return;

    const loadRound = async () => {
      try {
        const data = await getRound(id);
        setRound(data);
        updateTimeLeft(data);
        
        const stats = await getStats(user.id, id);
        setMyStats(stats);
      } catch (error) {
        console.error('Error loading round:', error);
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    loadRound();

    socketRef.current = io(API_URL);
    socketRef.current.on(`round:${id}`, (data: any) => {
      loadRound();
      if (data.userId === user.id) {
        setMyStats({ taps: data.taps, score: data.score });
      }
    });

    intervalRef.current = setInterval(() => {
      if (round) {
        updateTimeLeft(round);
      }
    }, 1000);

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [id, user, navigate]);

  const updateTimeLeft = (roundData: RoundData) => {
    const now = new Date();
    const startDate = new Date(roundData.startDate);
    const endDate = new Date(roundData.endDate);

    if (now < startDate) {
      const diff = startDate.getTime() - now.getTime();
      const seconds = Math.floor(diff / 1000);
      const minutes = Math.floor(seconds / 60);
      const secs = seconds % 60;
      setTimeLeft(`${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
    } else if (now >= startDate && now <= endDate) {
      const diff = endDate.getTime() - now.getTime();
      const seconds = Math.floor(diff / 1000);
      const minutes = Math.floor(seconds / 60);
      const secs = seconds % 60;
      setTimeLeft(`${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
    } else {
      setTimeLeft('00:00');
    }
  };

  const handleTap = async () => {
    if (!id || !user || tapping || round?.status !== 'active') return;

    setTapping(true);
    try {
      await tap(user.id, id);
    } catch (error: any) {
      const message = error.response?.data?.message || 'Ошибка при тапе';
      if (message.includes('not active')) {
        const data = await getRound(id);
        setRound(data);
      } else {
        alert(message);
      }
    } finally {
      setTapping(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Загрузка...</div>
      </div>
    );
  }

  if (!round) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Раунд не найден</div>
      </div>
    );
  }

  const myUserStats = round.userStats.find((s) => s.userId === user?.id);

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
          >
            ← Назад к раундам
          </button>
          <div className="text-lg">Игрок: {user?.username}</div>
        </div>

        <div className="bg-gray-800 rounded-lg p-8 border border-gray-700">
          <div className="text-center mb-8">
            <div className="mb-6 select-none flex justify-center" onClick={handleTap} style={{ cursor: round.status === 'active' ? 'pointer' : 'default' }}>
              <div style={{ width: '200px', height: '200px' }}>
                <Lottie animationData={gooseAnimation} loop={true} style={{ width: '100%', height: '100%' }} />
              </div>
            </div>
            {round.status === 'active' && (
              <button
                onClick={handleTap}
                disabled={tapping}
                className="px-8 py-4 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 rounded-lg text-xl font-bold transition-colors"
              >
                {tapping ? 'Тапаю...' : 'ТАПАТЬ!'}
              </button>
            )}
          </div>

          <div className="text-center mb-8">
            {round.status === 'cooldown' && (
              <>
                <div className="text-2xl font-bold mb-2">Cooldown</div>
                <div className="text-xl">До начала раунда: {timeLeft}</div>
              </>
            )}
            {round.status === 'active' && (
              <>
                <div className="text-2xl font-bold mb-2 text-green-400">Раунд активен!</div>
                <div className="text-xl mb-4">До конца осталось: {timeLeft}</div>
                <div className="text-lg">Мои очки - {myUserStats?.score || myStats.score}</div>
              </>
            )}
            {round.status === 'finished' && (
              <>
                <div className="text-2xl font-bold mb-4">Раунд завершен</div>
                <div className="space-y-2 text-left max-w-md mx-auto">
                  <div className="border-t border-gray-700 pt-4">
                    <div>Всего: {round.totalScore}</div>
                    {round.winner && (
                      <div className="text-yellow-400">
                        Победитель - {round.winner.username}: {round.winner.score}
                      </div>
                    )}
                    <div>Мои очки: {myUserStats?.score || myStats.score}</div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

