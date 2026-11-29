import {useEffect,useState} from 'react';
import './installApp.css';

export default function InstallApp(){
 const [prompt,setPrompt]=useState(null),[dismissed,setDismissed]=useState(false),[installed,setInstalled]=useState(false);
 const [instructions,setInstructions]=useState(false);
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
 const standalone=window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
 const lang=(navigator.language||'en').slice(0,2);
 const labels=lang==='uz'?{install:'Ilovani o‘rnatish',close:'Yopish',ios:'Safari menyusidagi Ulashish tugmasini bosing va “Bosh ekranga qo‘shish”ni tanlang.'}:lang==='ru'?{install:'Установить приложение',close:'Закрыть',ios:'В Safari нажмите «Поделиться», затем «На экран Домой».'}:{install:'Install app',close:'Close',ios:'In Safari, tap Share, then choose Add to Home Screen.'};
 useEffect(()=>{
  const offer=event=>{event.preventDefault();setPrompt(event);};
  const done=()=>{setInstalled(true);setPrompt(null);};
  window.addEventListener('beforeinstallprompt',offer);window.addEventListener('appinstalled',done);
  return()=>{window.removeEventListener('beforeinstallprompt',offer);window.removeEventListener('appinstalled',done);};
 },[]);
 if(standalone||installed||dismissed||(!prompt&&!ios))return null;
 async function install(){if(ios&&!prompt){setInstructions(true);return;}await prompt.prompt();setPrompt(null);}
 return <aside className="app-install"><button type="button" className="app-install__action" onClick={install}>↓ {labels.install}</button><button type="button" className="app-install__close" aria-label={labels.close} onClick={()=>setDismissed(true)}>×</button>{instructions&&<p>{labels.ios}</p>}</aside>;
}
