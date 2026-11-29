import {useLanguage} from '../i18n/context';
import './landscapeHint.css';
export default function LandscapeHint(){
 const {language}=useLanguage();
 const standalone=window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
 if(!standalone)return null;
 const text=language==='uz'?'Qulay o\u2018ynash uchun telefonni yon tomonga aylantiring':language==='ru'?'\u0414\u043b\u044f \u0438\u0433\u0440\u044b \u043f\u043e\u0432\u0435\u0440\u043d\u0438\u0442\u0435 \u0442\u0435\u043b\u0435\u0444\u043e\u043d \u0433\u043e\u0440\u0438\u0437\u043e\u043d\u0442\u0430\u043b\u044c\u043d\u043e':'Rotate your phone sideways for the best experience';
 return <div className="app-landscape-hint" role="status">&#8635; {text}</div>;
}
