import FriendApp from '../friendProject/App';
import { useLanguage } from '../context/LanguageContext';
import '../friendProject/index.css';
import '../friendProject/App.css';

/** Mounted climate & 3D district hub synced with the global Bangla/English switcher. */
export function FriendProjectPage() {
  const { lang, setLang } = useLanguage();
  return (
    <div className="friend-project-root">
      <FriendApp embedded externalLang={lang} onExternalLangChange={setLang} />
    </div>
  );
}
