"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle, BarChart3, Bell, Building2, CalendarDays, Check, ChevronLeft,
  ChevronRight, CircleHelp, Clock3, Coffee, DoorOpen, FileText, LayoutDashboard,
  LogIn, LogOut, Menu, MessageSquareWarning, MoreHorizontal, Plus, Search,
  Settings, ShieldCheck, Users, X, Zap,
} from "lucide-react";

type View = "Resumen" | "Mi jornada" | "Salas" | "Incidencias" | "Equipo" | "Administración";
type Room = { id: number; name: string; floor: string; capacity: number; equipment: string; available: boolean; next: string; color: string };

const navItems: { label: View; icon: typeof LayoutDashboard }[] = [
  { label: "Resumen", icon: LayoutDashboard },
  { label: "Mi jornada", icon: Clock3 },
  { label: "Salas", icon: DoorOpen },
  { label: "Incidencias", icon: MessageSquareWarning },
  { label: "Equipo", icon: Users },
  { label: "Administración", icon: ShieldCheck },
];

const initialRooms: Room[] = [
  { id: 1, name: "Sala Mediterráneo", floor: "Planta 2", capacity: 8, equipment: "Pantalla · Meet", available: true, next: "Libre hasta las 12:30", color: "blue" },
  { id: 2, name: "Sala Mirador", floor: "Planta 3", capacity: 12, equipment: "Proyector · Pizarra", available: false, next: "Disponible a las 11:30", color: "amber" },
  { id: 3, name: "Sala Ágora", floor: "Planta 1", capacity: 5, equipment: "Pantalla · Teams", available: true, next: "Libre hasta las 14:00", color: "teal" },
];

function formatElapsed(seconds: number) {
  const h = Math.floor(seconds / 3600).toString().padStart(2, "0");
  const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${h}:${m}:${s}`;
}

export default function Home() {
  const [activeView, setActiveView] = useState<View>("Resumen");
  const [clocked, setClocked] = useState(true);
  const [elapsed, setElapsed] = useState(2 * 3600 + 17 * 60 + 42);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [rooms, setRooms] = useState(initialRooms);
  const [modal, setModal] = useState<"booking" | "incident" | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!clocked) return;
    const id = window.setInterval(() => setElapsed((v) => v + 1), 1000);
    return () => window.clearInterval(id);
  }, [clocked]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const today = useMemo(() => new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long" }).format(new Date()), []);

  function go(view: View) {
    setActiveView(view);
    setSidebarOpen(false);
  }

  function openBooking(room?: Room) {
    const chosen = room ?? rooms.find((item) => item.available) ?? rooms[0];
    setSelectedRoom(chosen);
    setModal("booking");
  }

  function confirmBooking() {
    if (selectedRoom) {
      setRooms((all) => all.map((r) => r.id === selectedRoom.id ? { ...r, available: false, next: "Tu reserva · 12:30–13:15" } : r));
      setToast(`Reserva confirmada en ${selectedRoom.name}`);
    }
    setModal(null);
  }

  return (
    <main className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="brand"><span className="brand-mark"><Zap size={19} /></span><span>Nexo<span>Work</span></span></div>
        <button className="sidebar-close" aria-label="Cerrar menú" onClick={() => setSidebarOpen(false)}><X /></button>
        <nav className="main-nav" aria-label="Navegación principal">
          <p className="nav-caption">Espacio de trabajo</p>
          {navItems.slice(0, 5).map(({ label, icon: Icon }) => (
            <button key={label} className={activeView === label ? "active" : ""} onClick={() => go(label)}><Icon size={19} /><span>{label}</span>{label === "Incidencias" && <b>3</b>}</button>
          ))}
          <p className="nav-caption nav-caption-spaced">Gestión</p>
          {navItems.slice(5).map(({ label, icon: Icon }) => (
            <button key={label} className={activeView === label ? "active" : ""} onClick={() => go(label)}><Icon size={19} /><span>{label}</span></button>
          ))}
        </nav>
        <div className="sidebar-help"><CircleHelp size={20}/><div><strong>¿Necesitas ayuda?</strong><span>Centro de soporte</span></div><ChevronRight size={17}/></div>
        <div className="user-mini"><span className="avatar">JP</span><div><strong>Julián Parra</strong><span>Marketing</span></div><MoreHorizontal size={20}/></div>
      </aside>

      {sidebarOpen && <button className="sidebar-backdrop" aria-label="Cerrar menú" onClick={() => setSidebarOpen(false)} />}

      <section className="workspace">
        <header className="topbar">
          <button className="menu-button" aria-label="Abrir menú" onClick={() => setSidebarOpen(true)}><Menu /></button>
          <div className="search"><Search size={18}/><input aria-label="Buscar" placeholder="Buscar personas, salas o incidencias..."/><kbd>⌘ K</kbd></div>
          <div className="top-actions"><button aria-label="Notificaciones" className="icon-button notification"><Bell size={20}/><i /></button><span className="top-divider"/><div className="company"><span className="company-icon"><Building2 size={17}/></span><div><strong>Innovación Digital S.L.</strong><span>Sede Tarragona</span></div><ChevronRight size={16}/></div></div>
        </header>

        <div className="page">
          <div className="page-heading">
            <div><p className="eyebrow">{today}</p><h1>{activeView === "Resumen" ? "Buenos días, Julián" : activeView}</h1><p>{activeView === "Resumen" ? "Todo está en orden. Aquí tienes el pulso de tu jornada." : subtitles[activeView]}</p></div>
            <div className="heading-actions"><button className="btn secondary" onClick={() => setModal("incident")}><AlertTriangle size={17}/> Comunicar incidencia</button><button className="btn primary" onClick={() => openBooking()}><Plus size={18}/> Reservar sala</button></div>
          </div>

          {activeView === "Resumen" && <Dashboard clocked={clocked} elapsed={elapsed} setClocked={setClocked} rooms={rooms} openBooking={openBooking} go={go} />}
          {activeView === "Mi jornada" && <Workday clocked={clocked} elapsed={elapsed} setClocked={setClocked} />}
          {activeView === "Salas" && <Rooms rooms={rooms} openBooking={openBooking} />}
          {activeView === "Incidencias" && <Incidents onNew={() => setModal("incident")} />}
          {activeView === "Equipo" && <Team />}
          {activeView === "Administración" && <Admin />}
        </div>
      </section>

      {modal && <div className="modal-layer" role="dialog" aria-modal="true">
        <button className="modal-backdrop" aria-label="Cerrar" onClick={() => setModal(null)}/>
        <div className="modal-card">
          <div className="modal-head"><div><span className="modal-icon">{modal === "booking" ? <CalendarDays/> : <AlertTriangle/>}</span><div><h2>{modal === "booking" ? "Reservar una sala" : "Comunicar una incidencia"}</h2><p>{modal === "booking" ? "Confirma el espacio y la franja horaria." : "Cuéntanos qué ocurre y lo asignaremos al equipo adecuado."}</p></div></div><button aria-label="Cerrar" onClick={() => setModal(null)}><X/></button></div>
          {modal === "booking" ? <>
            <label>Sala<select value={selectedRoom?.id ?? 1} onChange={(e) => setSelectedRoom(rooms.find(r => r.id === Number(e.target.value)) ?? null)}>{rooms.map(r => <option key={r.id} value={r.id}>{r.name} · {r.capacity} personas</option>)}</select></label>
            <div className="form-grid"><label>Fecha<input type="date" defaultValue="2026-07-17"/></label><label>Hora de inicio<input type="time" defaultValue="12:30"/></label></div>
            <div className="form-grid"><label>Duración<select defaultValue="45"><option value="30">30 minutos</option><option value="45">45 minutos</option><option value="60">1 hora</option></select></label><label>Asistentes<input type="number" defaultValue="4" min="1"/></label></div>
            <label>Motivo<input defaultValue="Reunión de seguimiento"/></label>
            <div className="availability-note"><Check size={17}/> La sala está disponible en esta franja</div>
            <div className="modal-actions"><button className="btn secondary" onClick={() => setModal(null)}>Cancelar</button><button className="btn primary" onClick={confirmBooking}>Confirmar reserva</button></div>
          </> : <>
            <label>Categoría<select><option>Equipamiento o instalaciones</option><option>Acceso y seguridad</option><option>Software y sistemas</option><option>Otro</option></select></label>
            <label>Asunto<input placeholder="Describe el problema en una frase"/></label>
            <label>Descripción<textarea rows={4} placeholder="Incluye todos los detalles que puedan ayudarnos..."/></label>
            <div className="form-grid"><label>Prioridad<select><option>Normal</option><option>Alta</option><option>Urgente</option></select></label><label>Ubicación<input defaultValue="Sede Tarragona"/></label></div>
            <div className="modal-actions"><button className="btn secondary" onClick={() => setModal(null)}>Cancelar</button><button className="btn primary" onClick={() => { setModal(null); setToast("Incidencia INC-2026-084 registrada"); }}>Enviar incidencia</button></div>
          </>}
        </div>
      </div>}
      {toast && <div className="toast"><span><Check size={17}/></span>{toast}</div>}
    </main>
  );
}

const subtitles: Record<View, string> = {
  "Resumen": "", "Mi jornada": "Consulta y gestiona tu registro horario.", "Salas": "Encuentra un espacio disponible y reserva en segundos.",
  "Incidencias": "Sigue el estado de tus solicitudes y comunica nuevos problemas.", "Equipo": "Disponibilidad y ubicación del equipo en tiempo real.", "Administración": "Indicadores, control horario y gestión global de la organización."
};

function Dashboard({ clocked, elapsed, setClocked, rooms, openBooking, go }: { clocked: boolean; elapsed: number; setClocked: (v:boolean)=>void; rooms: Room[]; openBooking:(r?:Room)=>void; go:(v:View)=>void }) {
  return <>
    <section className="hero-grid">
      <article className="time-card">
        <div className="time-top"><span className={`status-pill ${clocked ? "working" : "off"}`}><i/>{clocked ? "Jornada en curso" : "Jornada finalizada"}</span><span>Entrada hoy · 08:32</span></div>
        <div className="clock-row"><div><span>Tiempo trabajado</span><strong>{formatElapsed(elapsed)}</strong><small>Objetivo diario: 8 h</small></div><div className="progress-ring" style={{"--progress": `${Math.min(100, elapsed / 288)}%`} as React.CSSProperties}><span>{Math.round(elapsed / 288)}<small>%</small></span></div></div>
        <div className="time-actions"><button className={`clock-button ${clocked ? "danger" : "start"}`} onClick={() => setClocked(!clocked)}>{clocked ? <LogOut/> : <LogIn/>}<span><strong>{clocked ? "Fichar salida" : "Fichar entrada"}</strong><small>{clocked ? "Finalizar jornada" : "Comenzar jornada"}</small></span></button><button className="pause-button"><Coffee size={20}/><span><strong>Iniciar pausa</strong><small>Descanso</small></span></button></div>
      </article>
      <article className="agenda-card card">
        <div className="card-head"><div><span className="head-icon blue"><CalendarDays size={19}/></span><div><h2>Próximo evento</h2><p>Tu agenda para hoy</p></div></div><button onClick={() => go("Salas")}>Ver calendario</button></div>
        <div className="next-event"><span className="event-time"><strong>11:30</strong><small>45 min</small></span><div><span className="event-type">REUNIÓN</span><h3>Seguimiento campaña Q3</h3><p><DoorOpen size={15}/> Sala Mirador · 6 asistentes</p></div></div>
        <div className="agenda-foot"><span><i/> En 28 minutos</span><div className="attendees"><b>AM</b><b>LC</b><b>DV</b><b>+3</b></div></div>
      </article>
    </section>

    <section className="metric-grid">
      <Metric icon={<Clock3/>} color="teal" label="Horas esta semana" value="30 h 42 min" note="76% del objetivo" trend="+2,4 h" />
      <Metric icon={<DoorOpen/>} color="blue" label="Salas disponibles" value={`${rooms.filter(r=>r.available).length} de ${rooms.length}`} note="Ahora mismo" trend="Tiempo real" />
      <Metric icon={<FileText/>} color="amber" label="Incidencias abiertas" value="3" note="1 requiere atención" trend="Ver todas" />
      <Metric icon={<Users/>} color="violet" label="Equipo en oficina" value="18 de 24" note="75% presencial" trend="6 remoto" />
    </section>

    <section className="content-grid">
      <article className="card schedule-card">
        <div className="card-head"><div><h2>Mi semana</h2><p>14–18 de julio</p></div><div className="week-nav"><button><ChevronLeft/></button><button>Hoy</button><button><ChevronRight/></button></div></div>
        <div className="week-chart">
          {[{d:"LUN",n:14,h:"8:04",p:94},{d:"MAR",n:15,h:"7:48",p:90},{d:"MIÉ",n:16,h:"6:52",p:79},{d:"JUE",n:17,h:"—",p:0},{d:"VIE",n:18,h:"—",p:0}].map((x,i)=><div className={`day-col ${i===2?"today":""}`} key={x.d}><span>{x.d}</span><b>{x.n}</b><div className="bar-track"><i style={{height:`${x.p}%`}}/></div><strong>{x.h}</strong></div>)}
        </div>
        <div className="week-summary"><span><i/> Horas trabajadas <strong>22 h 44 min</strong></span><span><i/> Objetivo semanal <strong>40 h</strong></span><span className="week-total">Faltan <strong>17 h 16 min</strong></span></div>
      </article>
      <article className="card rooms-card">
        <div className="card-head"><div><h2>Salas en tiempo real</h2><p>Disponibilidad ahora</p></div><button onClick={() => go("Salas")}>Ver todas</button></div>
        <div className="room-list">{rooms.map(room => <button className="room-row" key={room.id} onClick={() => room.available && openBooking(room)}><span className={`room-art ${room.color}`}><DoorOpen/></span><div><h3>{room.name}</h3><p>{room.floor} · {room.capacity} personas</p></div><span className={`room-status ${room.available ? "available":"busy"}`}><i/>{room.available ? "Disponible":"Ocupada"}<small>{room.next}</small></span><ChevronRight size={18}/></button>)}</div>
      </article>
    </section>
  </>;
}

function Metric({icon,color,label,value,note,trend}:{icon:React.ReactNode;color:string;label:string;value:string;note:string;trend:string}) { return <article className="metric-card card"><div className={`metric-icon ${color}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong><small>{note}</small></div><b className={color}>{trend}</b></article> }

function Workday({clocked,elapsed,setClocked}:{clocked:boolean;elapsed:number;setClocked:(v:boolean)=>void}) { return <section className="detail-layout"><article className="card big-clock"><span className={`status-pill ${clocked?"working":"off"}`}><i/>{clocked?"Jornada en curso":"Fuera de jornada"}</span><p>Tiempo trabajado hoy</p><strong>{formatElapsed(elapsed)}</strong><div className="work-progress"><i style={{width:`${Math.min(100,elapsed/288)}%`}}/></div><small>{Math.round(elapsed/288)}% de la jornada completada</small><button className={`btn ${clocked?"danger-solid":"primary"}`} onClick={()=>setClocked(!clocked)}>{clocked?<LogOut/>:<LogIn/>}{clocked?"Fichar salida":"Fichar entrada"}</button></article><article className="card timeline"><div className="card-head"><div><h2>Actividad de hoy</h2><p>Miércoles, 16 de julio</p></div></div>{[["08:32","Entrada","Oficina · Sede Tarragona"],["10:15","Pausa","18 minutos"],["10:33","Reanudación","Jornada activa"]].map((x,i)=><div className="timeline-row" key={x[0]}><span>{x[0]}</span><i className={i===2?"active":""}/><div><strong>{x[1]}</strong><p>{x[2]}</p></div></div>)}</article><article className="card month-summary"><h2>Resumen de julio</h2><div className="stat-pair"><div><span>Horas registradas</span><strong>112 h 35 min</strong></div><div><span>Días trabajados</span><strong>14</strong></div><div><span>Balance mensual</span><strong className="positive">+1 h 24 min</strong></div><div><span>Puntualidad</span><strong>98%</strong></div></div></article></section> }

function Rooms({rooms,openBooking}:{rooms:Room[];openBooking:(r?:Room)=>void}) { return <><div className="filter-row"><div className="segmented"><button className="active">Todas</button><button>Disponibles</button><button>Mis reservas</button></div><div className="date-control"><ChevronLeft/><span>Hoy, 16 de julio</span><ChevronRight/></div></div><section className="room-cards">{rooms.concat([{...rooms[0],id:4,name:"Sala Delta",floor:"Planta 1",capacity:4,available:false,next:"Disponible a las 13:00",color:"violet"}]).map(room=><article className="room-detail card" key={room.id}><div className={`room-visual ${room.color}`}><DoorOpen/><span className={`room-badge ${room.available?"available":"busy"}`}><i/>{room.available?"Disponible":"Ocupada"}</span></div><div className="room-body"><h2>{room.name}</h2><p>{room.floor} · Hasta {room.capacity} personas</p><div className="room-equipment">{room.equipment}</div><div className="room-slots"><span className="past">09:00</span><span className="busy">10:00</span><span className={room.available?"free":"busy"}>11:00</span><span className="free">12:00</span></div><button className="btn primary full" disabled={!room.available} onClick={()=>openBooking(room)}>{room.available?"Reservar esta sala":"Ver próxima disponibilidad"}</button></div></article>)}</section></> }

function Incidents({onNew}:{onNew:()=>void}) { const rows=[["INC-2026-081","El monitor de la sala Ágora no enciende","Equipamiento","En curso","Alta","Hace 2 h"],["INC-2026-076","Error al acceder a la VPN","Sistemas","Pendiente","Normal","Ayer"],["INC-2026-068","Temperatura elevada en planta 2","Instalaciones","Resuelta","Normal","14 jul"]]; return <article className="card data-card"><div className="table-tools"><div className="segmented"><button className="active">Abiertas <b>3</b></button><button>Resueltas</button><button>Todas</button></div><button className="btn primary" onClick={onNew}><Plus/>Nueva incidencia</button></div><div className="data-table"><div className="table-row table-head"><span>Referencia</span><span>Incidencia</span><span>Estado</span><span>Prioridad</span><span>Actualización</span></div>{rows.map(r=><div className="table-row" key={r[0]}><span className="ref">{r[0]}</span><span><strong>{r[1]}</strong><small>{r[2]}</small></span><span><b className={`ticket-status ${r[3].toLowerCase().replace(" ","-")}`}>{r[3]}</b></span><span><i className={`priority ${r[4].toLowerCase()}`}/>{r[4]}</span><span>{r[5]} <ChevronRight/></span></div>)}</div></article> }

function Team() { const people=[["AM","Ana Martínez","Dirección","En oficina"],["LC","Laura Costa","Diseño","En reunión"],["DV","David Vidal","Tecnología","Remoto"],["MS","Marta Soler","Administración","En oficina"],["JR","Jordi Roca","Comercial","Ausente"],["EP","Elena Puig","Marketing","En oficina"]]; return <><div className="team-summary"><Metric icon={<Building2/>} color="teal" label="En la oficina" value="18" note="75% del equipo" trend="Ahora"/><Metric icon={<Users/>} color="blue" label="Teletrabajando" value="6" note="25% del equipo" trend="Hoy"/><Metric icon={<CalendarDays/>} color="violet" label="De vacaciones" value="2" note="Vuelven el lunes" trend="Ver"/></div><section className="people-grid">{people.map((p,i)=><article className="person card" key={p[1]}><span className={`person-avatar a${i}`}>{p[0]}</span><h3>{p[1]}</h3><p>{p[2]}</p><span className={`presence ${p[3].toLowerCase().replace(" ","-")}`}><i/>{p[3]}</span><button><MoreHorizontal/></button></article>)}</section></> }

function Admin() { return <><section className="admin-kpis"><article className="admin-kpi card"><span>Presencia hoy</span><strong>83%</strong><p><b>20</b> de 24 empleados</p><div className="sparkline"><i/><i/><i/><i/><i/><i/><i/></div></article><article className="admin-kpi card"><span>Horas registradas</span><strong>148,6 h</strong><p><b>+4,2%</b> frente al miércoles pasado</p><div className="sparkline blue"><i/><i/><i/><i/><i/><i/><i/></div></article><article className="admin-kpi card"><span>Ocupación de salas</span><strong>68%</strong><p><b>24</b> reservas esta semana</p><div className="sparkline violet"><i/><i/><i/><i/><i/><i/><i/></div></article></section><section className="admin-grid"><article className="card chart-card"><div className="card-head"><div><h2>Presencia semanal</h2><p>Comparativa por modalidad de trabajo</p></div><select><option>Esta semana</option></select></div><div className="legend"><span><i className="office"/>Oficina</span><span><i className="remote"/>Remoto</span><span><i className="absent"/>Ausencias</span></div><div className="stack-chart">{[[70,20,10],[78,18,4],[74,22,4],[83,13,4],[68,24,8]].map((x,i)=><div key={i}><span><i className="office" style={{height:`${x[0]}%`}}/><i className="remote" style={{height:`${x[1]}%`}}/><i className="absent" style={{height:`${x[2]}%`}}/></span><b>{["Lun","Mar","Mié","Jue","Vie"][i]}</b></div>)}</div></article><article className="card admin-actions"><div className="card-head"><div><h2>Acciones rápidas</h2><p>Administración del espacio</p></div></div>{[[Users,"Gestionar empleados","Altas, permisos y equipos"],[Clock3,"Revisar fichajes","4 solicitudes pendientes"],[DoorOpen,"Configurar salas","Espacios y equipamiento"],[BarChart3,"Exportar informes","Control horario y ocupación"],[Settings,"Ajustes generales","Sedes, horarios y políticas"]].map(([Icon,title,sub])=>{const I=Icon as typeof Users; return <button key={String(title)}><span><I/></span><div><strong>{String(title)}</strong><small>{String(sub)}</small></div><ChevronRight/></button>})}</article></section></> }
