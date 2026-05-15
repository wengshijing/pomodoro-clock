import { useState, useEffect, useRef } from 'react'
import './App.css'

const WORK_TIME = 25 * 60; // 25分钟
const BREAK_TIME = 5 * 60; // 5分钟

function App() {
  const [timeLeft, setTimeLeft] = useState(WORK_TIME);
  const [isRunning, setIsRunning] = useState(false);
  const [isWork, setIsWork] = useState(true);
  const [pomodoroCount, setPomodoroCount] = useState(0);
  const intervalRef = useRef(null);
  const audioContextRef = useRef(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  const handleTimerComplete = () => {
    playNotificationSound();
    if (isWork) {
      setPomodoroCount(prev => prev + 1);
      setIsWork(false);
      setTimeLeft(BREAK_TIME);
    } else {
      setIsWork(true);
      setTimeLeft(WORK_TIME);
    }
    setIsRunning(false);
  };

  const playNotificationSound = () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.frequency.value = 800;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.5);

      setTimeout(() => {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.frequency.value = 1000;
        osc2.type = 'sine';
        gain2.gain.setValueAtTime(0.3, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        osc2.start(ctx.currentTime);
        osc2.stop(ctx.currentTime + 0.5);
      }, 200);
    } catch (e) {
      console.log('Audio play failed:', e);
    }
  };

  const handleStart = () => setIsRunning(true);
  const handlePause = () => setIsRunning(false);
  const handleReset = () => {
    setIsRunning(false);
    setIsWork(true);
    setTimeLeft(WORK_TIME);
  };
  const handleSkip = () => {
    handleTimerComplete();
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="app">
      <h1>番茄钟</h1>

      <div className="timer-display">
        <div className={`phase ${isWork ? 'work' : 'break'}`}>
          {isWork ? '工作时间' : '休息时间'}
        </div>
        <div className="time">{formatTime(timeLeft)}</div>
      </div>

      <div className="controls">
        {!isRunning ? (
          <button className="btn start" onClick={handleStart}>开始</button>
        ) : (
          <button className="btn pause" onClick={handlePause}>暂停</button>
        )}
        <button className="btn skip" onClick={handleSkip}>跳过</button>
        <button className="btn reset" onClick={handleReset}>重置</button>
      </div>

      <div className="counter">
        <span className="count-label">今日番茄:</span>
        <span className="count-value">{pomodoroCount}</span>
      </div>
    </div>
  )
}

export default App
