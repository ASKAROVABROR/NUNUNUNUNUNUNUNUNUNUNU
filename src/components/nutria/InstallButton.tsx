import { useEffect, useState } from 'react';
import { Download, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { t } from '@/i18n/uz';
type InstallEvent=Event & {prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>};
export function InstallButton(){
 const [prompt,setPrompt]=useState<InstallEvent|null>(null); const [installed,setInstalled]=useState(false);const [help,setHelp]=useState(false);const [ios,setIos]=useState(false);
 useEffect(()=>{
  setInstalled(window.matchMedia('(display-mode: standalone)').matches || ('standalone' in navigator && navigator.standalone===true));
  setIos(/iPhone|iPad|iPod/.test(navigator.userAgent));
  const before=(e:Event)=>{e.preventDefault();setPrompt(e as InstallEvent);};
  const after=()=>{setInstalled(true);setPrompt(null);};
  window.addEventListener('beforeinstallprompt',before);window.addEventListener('appinstalled',after);
  return()=>{window.removeEventListener('beforeinstallprompt',before);window.removeEventListener('appinstalled',after);};
 },[]);
 return <><Button className="install-button" variant="outline" disabled={installed} onClick={async()=>{if(prompt){await prompt.prompt();const choice=await prompt.userChoice;if(choice.outcome==='accepted')setInstalled(true);setPrompt(null);}else setHelp(true);}}>{installed?<Check/>:<Download/>}{installed?t.install.installed:t.install.button}</Button>{help&&<div className="install-backdrop" onClick={()=>setHelp(false)}><section className="install-dialog" role="dialog" aria-modal="true" aria-label={t.install.title} onClick={e=>e.stopPropagation()}><h2>{t.install.title}</h2><p>{ios?t.install.ios:t.install.android}</p><small>{t.install.internet}</small><Button onClick={()=>setHelp(false)}>{t.install.close}</Button></section></div>}</>;
}