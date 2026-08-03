import ChatOnboarding from './components/ChatOnboarding';
import TaskManager from './components/TaskManager';

export default function App() {
  return (
    <main
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
        width: '100%',
        maxWidth: 560,
        alignItems: 'stretch',
      }}
    >
      <ChatOnboarding />
      <TaskManager />
    </main>
  );
}
