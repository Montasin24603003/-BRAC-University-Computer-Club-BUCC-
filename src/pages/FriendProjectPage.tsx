import FriendApp from '../friendProject/App';
import '../friendProject/index.css';
import '../friendProject/App.css';

/** The friend's complete application is mounted as a native route in this app. */
export function FriendProjectPage() {
  return <div className="friend-project-root"><FriendApp embedded /></div>;
}
