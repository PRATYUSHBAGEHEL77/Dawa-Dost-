import React, { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Activity, ArrowDown, ArrowRight, Bell, Camera, Check, CheckCircle2, ChevronRight, Clock, HeartPulse, Languages, Menu, MessageCircle, Mic, Pill, Plus, ScanLine, ShieldCheck, Sparkles, Trash2, Upload, Volume2, X, CalendarDays, Edit3, Pause, AlertTriangle } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { createWorker } from 'tesseract.js'
gsap.registerPlugin(ScrollTrigger)

const seed = [
  { id: 'm1', name: 'Vitamin D3', dose: '1 tablet', frequency: 'Once daily', time: '08:00', meal: 'After breakfast', duration: 'As prescribed', notes: 'Sample medicine — replace with your prescription' },
  { id: 'm2', name: 'Medicine example', dose: 'As prescribed', frequency: 'Once daily', time: '20:00', meal: 'After dinner', duration: 'Confirm with pharmacist', notes: 'Demo entry. Do not use as a real instruction.' }
]
const readStore = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
const speak = (text, lang='hi-IN') => { if (!('speechSynthesis' in window)) return; window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = lang; window.speechSynthesis.speak(u) }
const today = () => new Date().toISOString().slice(0,10)

function CapsuleScene() {
  const mount = useRef(null)
  useEffect(() => {
    const el = mount.current; if (!el) return
    let renderer, scene, camera, mesh, frame
    // Three.js is loaded on demand to keep the first paint light.
    let disposed = false
    import('three').then(THREE => {
      if (disposed) return
      scene = new THREE.Scene()
      camera = new THREE.PerspectiveCamera(38, el.clientWidth / Math.max(el.clientHeight,1), .1, 100)
      camera.position.z = 6
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7))
      renderer.setSize(el.clientWidth, el.clientHeight)
      el.appendChild(renderer.domElement)
      const group = new THREE.Group()
      const matA = new THREE.MeshPhysicalMaterial({ color: 0x9bf2d0, metalness: .2, roughness: .18, clearcoat: 1 })
      const matB = new THREE.MeshPhysicalMaterial({ color: 0xeffff9, metalness: .08, roughness: .2, clearcoat: 1 })
      const cap = new THREE.Mesh(new THREE.CapsuleGeometry(.72, 1.15, 8, 24), matA)
      cap.rotation.z = Math.PI / 2
      const seam = new THREE.Mesh(new THREE.CylinderGeometry(.725,.725,.04,48), new THREE.MeshStandardMaterial({color:0x246e61}))
      seam.rotation.z = Math.PI/2
      group.add(cap, seam); scene.add(group); mesh = group
      scene.add(new THREE.HemisphereLight(0xc8fff0, 0x102b28, 2))
      const light = new THREE.PointLight(0x8df5ce, 55); light.position.set(2,3,4); scene.add(light)
      const animate = () => { frame = requestAnimationFrame(animate); if(mesh){ mesh.rotation.x += .0025; mesh.rotation.y += .006; mesh.position.y = Math.sin(Date.now()*.0007)*.12 } renderer.render(scene,camera) }
      animate()
      const resize = () => { if(!renderer) return; camera.aspect=el.clientWidth/Math.max(el.clientHeight,1); camera.updateProjectionMatrix(); renderer.setSize(el.clientWidth,el.clientHeight) }
      window.addEventListener('resize',resize)
      el._resize = resize
    }).catch(()=>{})
    return () => { disposed=true; cancelAnimationFrame(frame); window.removeEventListener('resize',el._resize); renderer?.dispose(); if(renderer?.domElement.parentNode===el) el.removeChild(renderer.domElement) }
  }, [])
  return <div className="capsule-scene" ref={mount} aria-label="A floating 3D medicine capsule" />
}

function Header({onScan}) {
  const [open,setOpen]=useState(false)
  return <header className="header"><a className="brand" href="#home"><span className="brand-mark"><Pill size={19}/></span><span>DAWA<span className="mint"> DOST</span><small>CARE, MADE CLEAR</small></span></a>
    <nav className={open?'nav open':'nav'}><a href="#how" onClick={()=>setOpen(false)}>How it works</a><a href="#assistant" onClick={()=>setOpen(false)}>Voice assistant</a><a href="#dashboard" onClick={()=>setOpen(false)}>My dashboard</a><button className="nav-cta" onClick={()=>{onScan();setOpen(false)}}>Scan prescription <ArrowRight size={15}/></button></nav>
    <button className="mobile-menu" aria-label="Toggle navigation" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
  </header>
}

function MedicineModal({medicine,onClose,onSave}) {
  const [form,setForm]=useState(medicine || {name:'',dose:'',frequency:'Once daily',time:'08:00',meal:'After breakfast',duration:'',notes:''})
  const update=(k,v)=>setForm(p=>({...p,[k]:v}))
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><motion.div className="modal" initial={{opacity:0,y:20,scale:.97}} animate={{opacity:1,y:0,scale:1}}><div className="modal-head"><div><span className="eyebrow">MEDICINE DETAILS</span><h3>{medicine?'Edit medicine':'Add a medicine'}</h3></div><button className="icon-btn" onClick={onClose} aria-label="Close"><X/></button></div>
    <form onSubmit={e=>{e.preventDefault();if(!form.name.trim()||!form.dose.trim())return;onSave({...form,id:medicine?.id||crypto.randomUUID()})}}>
      <label>Medicine name<input required value={form.name} onChange={e=>update('name',e.target.value)} placeholder="e.g. Name on your prescription"/></label>
      <div className="form-grid"><label>Dose / strength<input required value={form.dose} onChange={e=>update('dose',e.target.value)} placeholder="Only as prescribed"/></label><label>Frequency<select value={form.frequency} onChange={e=>update('frequency',e.target.value)}>{['Once daily','Twice daily','Three times daily','As needed','As prescribed'].map(x=><option>{x}</option>)}</select></label></div>
      <div className="form-grid"><label>Reminder time<input type="time" value={form.time} onChange={e=>update('time',e.target.value)}/></label><label>Meal timing<select value={form.meal} onChange={e=>update('meal',e.target.value)}>{['Before breakfast','After breakfast','Before lunch','After lunch','Before dinner','After dinner','With food','No meal link / confirm'].map(x=><option>{x}</option>)}</select></label></div>
      <label>Duration / end date<input value={form.duration} onChange={e=>update('duration',e.target.value)} placeholder="Enter exactly as prescribed"/></label>
      <label>Notes (optional)<textarea value={form.notes} onChange={e=>update('notes',e.target.value)} placeholder="Instructions confirmed by your doctor or pharmacist"/></label>
      <p className="form-safety"><ShieldCheck size={15}/> Enter only what your clinician prescribed. This app does not calculate doses.</p>
      <div className="modal-actions"><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" type="submit">Save medicine <Check size={16}/></button></div>
    </form></motion.div></div>
}

function Scanner({onClose}) {
  const [file,setFile]=useState(null),[busy,setBusy]=useState(false),[progress,setProgress]=useState(0),[raw,setRaw]=useState(''),[result,setResult]=useState(null),[error,setError]=useState('')
  const input=useRef(null)
  const scan=async()=>{if(!file)return;setBusy(true);setError('');setRaw('');setResult(null)
    try { const worker=await createWorker('eng',1,{logger:m=>{if(m.status==='recognizing text')setProgress(Math.round(m.progress*100))}}); const {data}=await worker.recognize(file); await worker.terminate(); setRaw(data.text||''); if(!data.text?.trim())throw new Error('No readable text found. Try a clearer photo.'); 
      setResult({medicines:[],reviewRequired:true,notice:'Text was read on this device. OCR does not reliably identify medicine names or dosage. Review the extracted text below with your pharmacist; nothing has been auto-filled.'})
    } catch(e){setError(e.message||'Could not read this image.')} finally{setBusy(false)}
  }
  return <div className="modal-backdrop"><motion.div className="modal scanner-modal" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}><div className="modal-head"><div><span className="eyebrow">PRESCRIPTION READER</span><h3>Scan your prescription</h3></div><button className="icon-btn" onClick={onClose}><X/></button></div>
    <div className="scan-drop" onClick={()=>input.current?.click()}><div className="scan-icon"><ScanLine/></div><b>{file?file.name:'Upload a prescription photo'}</b><span>JPG, PNG or camera capture · clear, well-lit image works best</span><button className="btn btn-ghost" type="button"><Upload size={16}/> Choose image</button><input ref={input} hidden type="file" accept="image/*" capture="environment" onChange={e=>{setFile(e.target.files?.[0]);setResult(null);setRaw('')}}/></div>
    {file&&<div className="file-row"><CheckCircle2 size={16}/><span>{file.name}</span><button onClick={()=>{setFile(null);setRaw('');setResult(null)}}>Remove</button></div>}
    {busy&&<div className="progress-wrap"><div className="progress-label"><span>Reading text with OCR…</span><b>{progress}%</b></div><div className="progress"><i style={{width:`${progress}%`}}/></div></div>}
    {error&&<p className="error-text">{error}</p>}
    {result&&<div className="extract-result"><h4><CheckCircle2 size={17}/> Extraction review</h4><p>{result.notice||'OCR completed. Review every field before saving.'}</p>{result.medicines?.length?result.medicines.map((m,i)=><div className="extract-item" key={i}><b>{m.name||'Unclear medicine name'}</b><span>Dose: {m.dose||'Not clear — confirm'}</span><span>Frequency: {m.frequency||'Not clear — confirm'}</span><span>Timing: {m.timing||'Not clear — confirm'}</span></div>):<p className="muted">No reliable structured medicine fields were identified. Use the original prescription and ask a pharmacist.</p>}<details><summary>View raw OCR text</summary><pre>{raw}</pre></details></div>}
    <div className="safety-note"><AlertTriangle size={17}/><span>OCR can misread handwriting. Never take medicine based only on this scan. Confirm medicine, strength, dose, timing and duration with your doctor or pharmacist.</span></div>
    <div className="modal-actions"><button className="btn btn-ghost" onClick={onClose}>Close</button><button className="btn btn-primary" disabled={!file||busy} onClick={scan}>{busy?'Scanning…':'Extract text'} <ArrowRight size={16}/></button></div>
  </motion.div></div>
}

function VoiceAssistant() {
  const [listening,setListening]=useState(false),[lang,setLang]=useState('hi-IN'),[question,setQuestion]=useState(''),[answer,setAnswer]=useState('Namaste! Main Dawa Dost hoon. Aap apni dawa ke baare mein pooch sakte hain. Main prescription par likhi baat samjhaunga, lekin dose guess nahi karunga.')
  const rec=useRef(null)
  const ask=(q=question)=>{if(!q.trim())return;setQuestion(q);const term=q.trim().toUpperCase();const glossary={'OD':'OD commonly means once daily. Confirm the meaning and timing on your own prescription with your pharmacist.','BD':'BD commonly means twice daily. Do not assume exact times; confirm the instructions on your prescription.','BID':'BID commonly means twice daily. Confirm the prescribed timing with your pharmacist.','TDS':'TDS commonly means three times daily. Confirm exact timing and meal instructions with your pharmacist.','TID':'TID commonly means three times daily. Confirm exact timing with your pharmacist.','SOS':'SOS commonly means take only when needed, as specifically prescribed. Confirm the reason, limits and instructions with your clinician.','AC':'AC commonly means before food. Confirm the exact interval and instruction with your pharmacist.','PC':'PC commonly means after food. Confirm the exact interval and instruction with your pharmacist.'};const key=Object.keys(glossary).find(k=>new RegExp('\\b'+k+'\\b').test(term));const msg=key?glossary[key]:'I can help with common prescription abbreviations, but I cannot determine when or how much of a medicine you should take. Please check the exact medicine, strength, dose and timing on your prescription with your doctor or pharmacist. Never rely on unclear handwriting or change a dose based on this tool.';setAnswer(msg)}
  const start=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){setAnswer('Is browser mein speech recognition available nahi hai. Neeche type karke pooch sakte hain.');return}const r=new SR();rec.current=r;r.lang=lang;r.interimResults=false;r.onresult=e=>ask(e.results[0][0].transcript);r.onerror=()=>setListening(false);r.onend=()=>setListening(false);r.start();setListening(true)}
  return <div className="voice-card"><div className="voice-top"><div><span className="eyebrow">DAWA DOST VOICE</span><h3>Bol ke poochhiye.</h3><p>Hindi, English ya Hinglish — jis zubaan mein aap comfortable hain.</p></div><select aria-label="Assistant language" value={lang} onChange={e=>setLang(e.target.value)}><option value="hi-IN">हिन्दी</option><option value="en-IN">English</option><option value="en-IN">Hinglish</option></select></div>
    <div className="voice-center"><button className={listening?'mic-button listening':'mic-button'} onClick={listening?()=>{rec.current?.stop();setListening(false)}:start} aria-label={listening?'Stop listening':'Start voice question'}><span className="mic-ripple"/><Mic size={31}/></button><div className="wave">{Array.from({length:17},(_,i)=><i key={i} style={{'--i':i}}/>)}</div><small>{listening?'Listening… boliye':'Tap the mic to speak'}</small></div>
    <div className="assistant-answer"><div className="answer-icon"><Sparkles size={16}/></div><p>{answer}</p><button title="Speak answer" onClick={()=>speak(answer,lang)}><Volume2 size={17}/></button></div>
    <form className="chat-input" onSubmit={e=>{e.preventDefault();ask()}}><input value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Yeh goli kab leni hai?"/><button className="send-btn" aria-label="Send question"><ArrowRight/></button></form>
    <p className="micro-note">For understanding only. Do not change or stop a medicine without professional advice.</p>
  </div>
}

function App() {
  const [meds,setMeds]=useState(()=>readStore('dd_meds',[])),[logs,setLogs]=useState(()=>readStore('dd_logs',{})),[modal,setModal]=useState(null),[scanner,setScanner]=useState(false),[toast,setToast]=useState(''),[chat,setChat]=useState(''),[chatAnswer,setChatAnswer]=useState('')
  const [mobileTab,setMobileTab]=useState('overview')
  useEffect(()=>{localStorage.setItem('dd_meds',JSON.stringify(meds))},[meds])
  useEffect(()=>{localStorage.setItem('dd_logs',JSON.stringify(logs))},[logs])
  useEffect(()=>{const lenis=new Lenis({duration:1.05,smoothWheel:true});let raf;const tick=t=>{lenis.raf(t);raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);lenis.on('scroll',ScrollTrigger.update);gsap.ticker.lagSmoothing(0);return()=>{cancelAnimationFrame(raf);lenis.destroy()}},[])
  useEffect(()=>{const els=gsap.utils.toArray('.reveal');els.forEach(el=>gsap.fromTo(el,{y:35,opacity:0},{y:0,opacity:1,duration:.8,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%',once:true}}));return()=>ScrollTrigger.getAll().forEach(t=>t.kill())},[])
  useEffect(()=>{if(!('Notification'in window))return;const ask=()=>Notification.requestPermission();document.querySelectorAll('[data-notify]').forEach(el=>el.addEventListener('click',ask,{once:true}))},[])
  const now=new Date(),date=today(),time=now.toTimeString().slice(0,5)
  const todays=useMemo(()=>meds.filter(m=>m.time).sort((a,b)=>a.time.localeCompare(b.time)),[meds])
  const due=todays.filter(m=>m.time<=time&&!logs[`${date}_${m.id}`])
  useEffect(()=>{if(!('Notification'in window)||Notification.permission!=='granted')return;const timer=setInterval(()=>{const t=new Date().toTimeString().slice(0,5);meds.forEach(m=>{const key=`${today()}_${m.id}`;if(m.time===t&&!logs[key])new Notification(`Dawa Dost: ${m.name}`,{body:`${m.meal||'Scheduled time'} · Please check your prescription.`})})},30000);return()=>clearInterval(timer)},[meds,logs])
  const flash=t=>{setToast(t);setTimeout(()=>setToast(''),2800)}
  const save=m=>{setMeds(p=>p.some(x=>x.id===m.id)?p.map(x=>x.id===m.id?m:x):[...p,m]);setModal(null);flash('Medicine saved')}
  const log=(m,status)=>{setLogs(p=>({...p,[`${date}_${m.id}`]:{status,at:new Date().toISOString()}}));flash(`${m.name}: ${status.toLowerCase()}`)}
  const snooze=m=>{setLogs(p=>({...p,[`${date}_${m.id}`]:{status:'Snoozed',at:new Date(Date.now()+15*60000).toISOString()}}));flash('Reminder snoozed for 15 minutes')}
  const chatAsk=e=>{e.preventDefault();if(!chat.trim())return;const q=chat.trim().toUpperCase();const glossary={'OD':'OD commonly means once daily. Confirm the exact timing on your prescription.','BD':'BD commonly means twice daily. Confirm the exact timing with your pharmacist.','BID':'BID commonly means twice daily. Confirm the exact timing with your pharmacist.','TDS':'TDS commonly means three times daily. Confirm the exact timing with your pharmacist.','TID':'TID commonly means three times daily. Confirm the exact timing with your pharmacist.','SOS':'SOS commonly means only when needed, as prescribed. Confirm the indication and limits with your clinician.','AC':'AC commonly means before food. Confirm the exact interval with your pharmacist.','PC':'PC commonly means after food. Confirm the exact interval with your pharmacist.'};const key=Object.keys(glossary).find(k=>new RegExp('\\b'+k+'\\b').test(q));setChatAnswer(key?glossary[key]:'This offline helper cannot interpret individual prescriptions or determine a safe dose. Please ask your doctor or pharmacist to explain the exact medicine, strength, frequency and timing. Never guess from unclear handwriting.') }
  return <div className="app" id="home">
    <Header onScan={()=>setScanner(true)}/>
    <main>
      <section className="hero">
        <div className="hero-orb orb-one"/><div className="hero-orb orb-two"/>
        <div className="hero-copy"><div className="pill-tag"><span/> A LITTLE MORE CARE, EVERY DAY</div><h1>Ab Dawa Samajhna<br/><em>Hua Aasan!</em></h1><p className="hero-sub">Your medicines, your language, your health.</p><p className="hero-desc">A calmer, clearer way to understand prescriptions, stay on schedule, and feel confident about everyday medicine routines.</p>
          <div className="hero-actions"><a className="btn btn-primary" href="#dashboard">Explore Dawa Dost <ArrowRight size={17}/></a><button className="btn btn-outline" onClick={()=>setScanner(true)}><ScanLine size={17}/> Scan prescription</button></div>
          <div className="hero-proof"><span><ShieldCheck size={15}/> Safety-first guidance</span><span><Languages size={15}/> Hindi · English · Hinglish</span></div>
        </div>
        <div className="hero-visual"><div className="visual-ring ring-a"/><div className="visual-ring ring-b"/><CapsuleScene/><div className="float-chip chip-a"><span className="chip-dot"/><div><b>Care, in your language</b><small>Simple. Clear. Human.</small></div></div><div className="float-chip chip-b"><div className="chip-check"><Check size={15}/></div><div><b>On-time reminders</b><small>Your routine, made easier</small></div></div><div className="visual-caption">A HEALTHIER DAILY RHYTHM <span>01 / 04</span></div></div>
        <a className="scroll-cue" href="#how"><ArrowDown size={15}/> SCROLL TO EXPLORE</a>
      </section>
      <section className="trust-strip"><span>BUILT AROUND REAL-LIFE CARE</span><div><HeartPulse/> Clarity over complexity</div><div><ShieldCheck/> Safety before suggestions</div><div><Languages/> Your language, your choice</div></section>
      <section className="section how-section" id="how"><div className="section-heading reveal"><span className="eyebrow">A LITTLE HELP GOES A LONG WAY</span><h2>Healthcare feels better<br/>when it feels <em>understood.</em></h2><p>Thoughtful tools that make everyday medicine routines easier for you and the people who care for you.</p></div>
        <div className="feature-grid"><article className="feature-card feature-dark reveal"><div className="feature-number">01 / UNDERSTAND</div><div className="feature-art"><div className="orbit-pill"><Pill size={54}/></div><span className="art-spark s1">✳</span><span className="art-spark s2">✧</span></div><h3>Prescription, decoded.</h3><p>Read a prescription image and review the extracted text. Unclear handwriting stays flagged for confirmation.</p><a href="#dashboard" onClick={()=>setScanner(true)}>Try prescription scan <ArrowRight size={15}/></a></article>
          <article className="feature-card feature-mint reveal"><div className="feature-number">02 / REMEMBER</div><div className="feature-art calendar-art"><div className="mini-calendar"><div>MON <b>12</b></div><div>TUE <b className="active-day">13</b></div><div>WED <b>14</b></div></div><span className="calendar-tick"><Check/></span></div><h3>Little reminders. Big relief.</h3><p>Organise medicine times and meal-linked reminders in one simple daily view.</p><a href="#dashboard">Build your routine <ArrowRight size={15}/></a></article>
          <article className="feature-card feature-lilac reveal"><div className="feature-number">03 / ASK</div><div className="feature-art chat-art"><div className="bubble bubble-left">Yeh kab leni hai?</div><div className="bubble bubble-right">Let's understand your prescription.</div><div className="chat-spark"><Sparkles/></div></div><h3>Ask in your own words.</h3><p>Voice and text support helps explain terms in simple Hindi, English or Hinglish.</p><a href="#assistant">Meet your voice assistant <ArrowRight size={15}/></a></article></div>
      </section>
      <section className="manifesto"><div className="manifesto-shape">✳</div><span className="eyebrow">CARE SHOULD HAVE NO LANGUAGE BARRIER</span><h2>Less confusion.<br/><em>More confidence.</em></h2><p>Designed for elders, families, caregivers and communities — with accessible language and clear, careful information.</p></section>
      <section className="section assistant-section" id="assistant"><div className="assistant-intro reveal"><span className="eyebrow">MEET YOUR DAWA DOST</span><h2>Just ask.<br/><em>We'll listen.</em></h2><p>Sometimes you just need someone to explain the words on a medicine strip or prescription. Start with a simple question.</p><div className="suggestions"><button onClick={()=>{document.querySelector('.chat-input input')?.focus()}}>“Yeh goli kab leni hai?”</button><button onClick={()=>{document.querySelector('.chat-input input')?.focus()}}>“What does BD mean?”</button></div></div><div className="reveal"><VoiceAssistant/></div></section>
      <section className="section dashboard-section" id="dashboard"><div className="dashboard-head reveal"><div><span className="eyebrow">YOUR PERSONAL CARE SPACE</span><h2>A little more in <em>control.</em></h2><p>Your medicines and daily routine, all in one place.</p></div><button className="btn btn-primary" onClick={()=>setModal({type:'add'})}><Plus size={17}/> Add medicine</button></div>
        <div className="dashboard-grid"><div className="dash-main">
          <div className="dash-card overview-card reveal"><div className="dash-card-head"><div><span className="eyebrow">TODAY AT A GLANCE</span><h3>Good day, good care.</h3></div><span className="date-pill"><CalendarDays size={14}/>{now.toLocaleDateString('en-IN',{day:'numeric',month:'short',weekday:'short'})}</span></div><div className="stat-row"><div className="stat"><strong>{meds.length}</strong><span>My medicines</span></div><div className="stat"><strong>{todays.length}</strong><span>Scheduled today</span></div><div className="stat"><strong>{Object.keys(logs).filter(k=>k.startsWith(date)&&logs[k].status==='Taken').length}</strong><span>Marked taken</span></div></div><div className="completion-track"><div><span>Today's progress</span><b>{todays.length?Math.round(Object.keys(logs).filter(k=>k.startsWith(date)&&logs[k].status==='Taken').length/todays.length*100):0}%</b></div><div className="progress"><i style={{width:`${todays.length?Math.min(100,Object.keys(logs).filter(k=>k.startsWith(date)&&logs[k].status==='Taken').length/todays.length*100):0}%`}}/></div></div></div>
          <div className="dash-card reveal"><div className="dash-card-head"><div><span className="eyebrow">DAILY ROUTINE</span><h3>Today's schedule</h3></div><span className="soft-count">{todays.length} planned</span></div>
            {todays.length===0?<div className="empty-state"><div><Pill/></div><b>Your medicine list starts here.</b><p>Add a medicine using the exact details from your prescription.</p><button className="text-link" onClick={()=>setModal({type:'add'})}>Add your first medicine <ArrowRight size={15}/></button></div>:<div className="schedule-list">{todays.map(m=>{const state=logs[`${date}_${m.id}`];return <div className="schedule-item" key={m.id}><div className="time-col"><b>{m.time}</b><span>{m.meal}</span></div><div className="schedule-icon"><Pill size={18}/></div><div className="medicine-info"><b>{m.name}</b><span>{m.dose} · {m.frequency}</span></div><div className="schedule-actions">{state?<span className={`status status-${state.status.toLowerCase()}`}>{state.status}</span>:<><button title="Taken" className="round-action taken" onClick={()=>log(m,'Taken')}><Check size={15}/></button><button title="Snooze 15 minutes" className="round-action" onClick={()=>snooze(m)}><Clock size={15}/></button><button title="Skipped" className="round-action skipped" onClick={()=>log(m,'Skipped')}><X size={15}/></button></>}</div></div>})}</div>}
          </div>
          <div className="dash-card reveal"><div className="dash-card-head"><div><span className="eyebrow">YOUR MEDICINE CABINET</span><h3>My medicines</h3></div><button className="text-link" onClick={()=>setModal({type:'add'})}>Add new <Plus size={15}/></button></div>
            {meds.length===0?<p className="muted">No medicines added yet.</p>:<div className="medicine-list">{meds.map(m=><div className="medicine-row" key={m.id}><div className="med-avatar"><Pill/></div><div className="medicine-info"><b>{m.name}</b><span>{m.dose} · {m.frequency}</span><small>{m.meal} · {m.time}</small></div><button className="icon-btn" title="Edit" onClick={()=>setModal({type:'edit',medicine:m})}><Edit3 size={16}/></button><button className="icon-btn danger" title="Delete" onClick={()=>{if(confirm(`Delete ${m.name}?`))setMeds(p=>p.filter(x=>x.id!==m.id))}}><Trash2 size={16}/></button></div>)}</div>}
          </div>
        </div><aside className="dash-side"><div className="side-card reminder-card reveal"><div className="side-icon"><Bell/></div><span className="eyebrow">UP NEXT</span><h3>{todays.find(m=>!logs[`${date}_${m.id}`])?.name||'You are all caught up'}</h3><p>{todays.find(m=>!logs[`${date}_${m.id}`])?`${todays.find(m=>!logs[`${date}_${m.id}`]).time} · ${todays.find(m=>!logs[`${date}_${m.id}`]).meal}`:'No pending medicine actions in your list.'}</p><button className="btn btn-dark" data-notify onClick={()=>{if('Notification'in window)Notification.requestPermission().then(p=>flash(p==='granted'?'Notifications enabled':'Notification permission not granted'));else flash('Notifications are not supported in this browser')}}>Enable notifications <ArrowRight size={15}/></button><small>Browser reminders work while this app is open.</small></div>
          <div className="side-card chat-card reveal"><div className="side-icon lilac-icon"><MessageCircle/></div><span className="eyebrow">ASK DAWA DOST</span><h3>One question can make things clearer.</h3><form onSubmit={chatAsk}><textarea value={chat} onChange={e=>setChat(e.target.value)} placeholder="Ask about a prescription term…"/><button className="btn btn-primary" type="submit">Ask a question <ArrowRight size={15}/></button></form>{chatAnswer&&<div className="chat-response">{chatAnswer}<button onClick={()=>speak(chatAnswer)}><Volume2 size={15}/></button></div>}</div>
          <div className="history-card reveal"><span className="eyebrow">RECENT ACTIVITY</span><h3>Reminder history</h3>{Object.entries(logs).slice(-5).reverse().map(([k,v])=><div className="history-row" key={k}><span className="history-dot"/><div><b>{meds.find(m=>k.endsWith(m.id))?.name||'Medicine reminder'}</b><small>{v.status} · {new Date(v.at).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}</small></div></div>)}{!Object.keys(logs).length&&<p className="muted">Your reminder activity will appear here.</p>}</div>
        </aside></div>
      </section>
      <section className="safety-banner"><div className="safety-symbol"><ShieldCheck/></div><div><span className="eyebrow">A PROMISE WE TAKE SERIOUSLY</span><h3>Helpful, never a guess.</h3><p>DAWA DOST helps you understand and organise information. It does not diagnose, prescribe or decide your dose. Always follow your clinician's instructions and confirm unclear information with a pharmacist.</p></div></section>
    </main>
    <footer><a className="brand" href="#home"><span className="brand-mark"><Pill size={18}/></span><span>DAWA<span className="mint"> DOST</span><small>CARE, MADE CLEAR</small></span></a><span>Made with care, for everyday care.</span><a href="#home">Back to top ↑</a><small>© {new Date().getFullYear()} DAWA DOST · Not a substitute for professional medical advice.</small></footer>
    <AnimatePresence>{modal&&<MedicineModal medicine={modal.medicine} onClose={()=>setModal(null)} onSave={save}/>}</AnimatePresence>
    {scanner&&<Scanner onClose={()=>setScanner(false)}/>}
    <AnimatePresence>{toast&&<motion.div className="toast" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:20}}><CheckCircle2 size={17}/>{toast}</motion.div>}</AnimatePresence>
  </div>
}
export default App
