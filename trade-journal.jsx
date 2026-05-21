import { useState } from "react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

const C = {
  bg:"#0a0d14",surface:"#111520",card:"#161b2e",border:"#1e2a45",
  accent:"#4f8ef7",green:"#00d4a0",red:"#ff4d6a",gold:"#f5c542",
  purple:"#a78bfa",text:"#e2e8f0",muted:"#64748b",dim:"#334155",
};

const sampleEquity = (() => {
  let val = 10000;
  return Array.from({length:60},(_,i)=>{
    const d = new Date(2025,0,1); d.setDate(d.getDate()+i*3);
    const ch=(Math.random()-0.42)*350; val=Math.max(7000,val+ch);
    return {date:d.toLocaleDateString("fa-IR",{month:"short",day:"numeric"}),equity:Math.round(val)};
  });
})();

const sampleMonthly = ["فروردین","اردیبهشت","خرداد","تیر","مرداد","شهریور","مهر","آبان","آذر","دی","بهمن","اسفند"]
  .map(m=>({month:m, pnl:Math.round((Math.random()-0.4)*2400)}));

const Tip = ({active,payload,label}) => {
  if(!active||!payload?.length) return null;
  return (
    <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:10,padding:"10px 16px",fontSize:13}}>
      <div style={{color:C.muted,marginBottom:4}}>{label}</div>
      {payload.map((p,i)=>(
        <div key={i} style={{color:p.value>=0?C.green:C.red,fontWeight:600}}>
          {(p.value>=0?"+":"")+p.value.toLocaleString()}
        </div>
      ))}
    </div>
  );
};

const StatCard = ({label,value,sub,color,icon,progress,goal}) => (
  <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:16,padding:"18px 20px",flex:1,minWidth:150,position:"relative",overflow:"hidden"}}>
    <div style={{position:"absolute",top:-20,right:-20,fontSize:70,opacity:0.04}}>{icon}</div>
    <div style={{color:C.muted,fontSize:11,letterSpacing:1,marginBottom:9,textTransform:"uppercase"}}>{label}</div>
    <div style={{fontSize:25,fontWeight:800,color:color||C.text,letterSpacing:-1}}>{value}</div>
    {sub && <div style={{color:C.muted,fontSize:12,marginTop:4}}>{sub}</div>}
    {progress!==undefined && (
      <div style={{marginTop:11}}>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:C.muted,marginBottom:4}}>
          <span>پیشرفت</span><span>{Math.round(Math.min(progress,100))}%</span>
        </div>
        <div style={{background:C.dim,borderRadius:99,height:5}}>
          <div style={{width:`${Math.min(progress,100)}%`,height:"100%",borderRadius:99,background:`linear-gradient(90deg,${color},${color}aa)`}} />
        </div>
        {goal && <div style={{fontSize:10,color:C.dim,marginTop:3}}>هدف: {goal.toLocaleString()}</div>}
      </div>
    )}
  </div>
);

const DWModal = ({type,balance,onClose,onSubmit}) => {
  const [amount,setAmount] = useState("");
  const [note,setNote] = useState("");
  const isD = type==="deposit";
  const num = Number(amount);
  const insuf = !isD && num>balance;
  const disabled = !amount||num<=0||insuf;
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.75)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:999,backdropFilter:"blur(6px)"}}>
      <div style={{background:C.card,border:`1px solid ${isD?C.green:C.red}44`,borderRadius:20,padding:28,width:330,boxShadow:`0 0 60px ${isD?C.green:C.red}22`}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:22}}>
          <span style={{fontSize:18,fontWeight:700,color:isD?C.green:C.red}}>{isD?"💰 واریز":"💸 برداشت"}</span>
          <button onClick={onClose} style={{background:"none",border:"none",color:C.muted,fontSize:20,cursor:"pointer"}}>✕</button>
        </div>
        {!isD && (
          <div style={{background:`${C.accent}15`,border:`1px solid ${C.accent}33`,borderRadius:10,padding:"8px 14px",marginBottom:14,fontSize:13,color:C.muted}}>
            موجودی: <span style={{color:C.accent,fontWeight:700}}>${balance.toLocaleString()}</span>
          </div>
        )}
        <div style={{marginBottom:13}}>
          <label style={{display:"block",color:C.muted,fontSize:12,marginBottom:6}}>مبلغ (دلار)</label>
          <input type="number" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0.00"
            style={{width:"100%",background:C.surface,border:`1px solid ${insuf?C.red:C.border}`,borderRadius:10,padding:"11px 14px",color:C.text,fontSize:17,outline:"none",boxSizing:"border-box"}} />
          {insuf && <div style={{color:C.red,fontSize:12,marginTop:5}}>⚠️ موجودی کافی نیست!</div>}
        </div>
        <div style={{marginBottom:20}}>
          <label style={{display:"block",color:C.muted,fontSize:12,marginBottom:6}}>توضیحات (اختیاری)</label>
          <input type="text" value={note} onChange={e=>setNote(e.target.value)} placeholder="توضیح..."
            style={{width:"100%",background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"11px 14px",color:C.text,fontSize:14,outline:"none",boxSizing:"border-box"}} />
        </div>
        <button onClick={()=>{if(!disabled){onSubmit(num,note);onClose();}}} disabled={disabled}
          style={{width:"100%",padding:13,borderRadius:12,border:"none",background:isD?C.green:C.red,color:"#fff",fontWeight:700,fontSize:15,cursor:disabled?"not-allowed":"pointer",opacity:disabled?0.5:1,fontFamily:"inherit"}}>
          تأیید {isD?"واریز":"برداشت"}
        </button>
      </div>
    </div>
  );
};

const SYMBOLS = ["XAUUSD","EURUSD","GBPUSD","BTCUSD","NASDAQ","SP500","USDJPY","GBPJPY","ETHUSD","AUDUSD"];

const AddTradeModal = ({onClose,onAdd}) => {
  const [form,setForm] = useState({symbol:"XAUUSD",type:"BUY",result:"WIN",pnl:"",rr:"",note:""});
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  const disabled = !form.pnl || Number(form.pnl)===0;
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.75)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:999,backdropFilter:"blur(6px)"}}>
      <div style={{background:C.card,border:`1px solid ${C.accent}44`,borderRadius:20,padding:26,width:350,boxShadow:`0 0 60px ${C.accent}22`,maxHeight:"90vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <span style={{fontSize:17,fontWeight:700,color:C.accent}}>➕ ثبت معامله</span>
          <button onClick={onClose} style={{background:"none",border:"none",color:C.muted,fontSize:20,cursor:"pointer"}}>✕</button>
        </div>
        <div style={{marginBottom:13}}>
          <label style={{display:"block",color:C.muted,fontSize:12,marginBottom:6}}>نماد</label>
          <select value={form.symbol} onChange={e=>set("symbol",e.target.value)}
            style={{width:"100%",background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"11px 14px",color:C.text,fontSize:14,outline:"none",boxSizing:"border-box"}}>
            {SYMBOLS.map(s=><option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div style={{display:"flex",gap:10,marginBottom:13}}>
          <div style={{flex:1}}>
            <label style={{display:"block",color:C.muted,fontSize:12,marginBottom:6}}>نوع</label>
            <div style={{display:"flex",gap:6}}>
              {["BUY","SELL"].map(t=>(
                <button key={t} onClick={()=>set("type",t)}
                  style={{flex:1,padding:"10px",borderRadius:9,border:`1px solid ${form.type===t?(t==="BUY"?C.green:C.red):C.border}`,background:form.type===t?(t==="BUY"?`${C.green}20`:`${C.red}20`):"transparent",color:form.type===t?(t==="BUY"?C.green:C.red):C.muted,fontWeight:700,cursor:"pointer",fontSize:13,fontFamily:"inherit"}}>{t}</button>
              ))}
            </div>
          </div>
          <div style={{flex:1}}>
            <label style={{display:"block",color:C.muted,fontSize:12,marginBottom:6}}>نتیجه</label>
            <div style={{display:"flex",gap:6}}>
              {["WIN","LOSS"].map(r=>(
                <button key={r} onClick={()=>set("result",r)}
                  style={{flex:1,padding:"10px",borderRadius:9,border:`1px solid ${form.result===r?(r==="WIN"?C.green:C.red):C.border}`,background:form.result===r?(r==="WIN"?`${C.green}20`:`${C.red}20`):"transparent",color:form.result===r?(r==="WIN"?C.green:C.red):C.muted,fontWeight:700,cursor:"pointer",fontSize:12,fontFamily:"inherit"}}>{r==="WIN"?"✅ برد":"❌ باخت"}</button>
              ))}
            </div>
          </div>
        </div>
        <div style={{display:"flex",gap:10,marginBottom:13}}>
          <div style={{flex:1}}>
            <label style={{display:"block",color:C.muted,fontSize:12,marginBottom:6}}>سود/زیان ($)</label>
            <input type="number" value={form.pnl} onChange={e=>set("pnl",e.target.value)} placeholder={form.result==="WIN"?"+200":"-100"}
              style={{width:"100%",background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"11px 14px",color:C.text,fontSize:15,outline:"none",boxSizing:"border-box"}} />
          </div>
          <div style={{flex:1}}>
            <label style={{display:"block",color:C.muted,fontSize:12,marginBottom:6}}>R:R</label>
            <input type="number" value={form.rr} onChange={e=>set("rr",e.target.value)} placeholder="1.5"
              style={{width:"100%",background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"11px 14px",color:C.text,fontSize:15,outline:"none",boxSizing:"border-box"}} />
          </div>
        </div>
        <div style={{marginBottom:20}}>
          <label style={{display:"block",color:C.muted,fontSize:12,marginBottom:6}}>یادداشت (اختیاری)</label>
          <input type="text" value={form.note} onChange={e=>set("note",e.target.value)} placeholder="استراتژی، درس، اشتباه..."
            style={{width:"100%",background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"11px 14px",color:C.text,fontSize:14,outline:"none",boxSizing:"border-box"}} />
        </div>
        <button onClick={()=>{if(!disabled){onAdd(form);onClose();}}} disabled={disabled}
          style={{width:"100%",padding:13,borderRadius:12,border:"none",background:`linear-gradient(135deg,${C.accent},${C.purple})`,color:"#fff",fontWeight:700,fontSize:15,cursor:disabled?"not-allowed":"pointer",opacity:disabled?0.5:1,fontFamily:"inherit"}}>
          ثبت معامله
        </button>
      </div>
    </div>
  );
};

const GoalModal = ({goals,onClose,onSave}) => {
  const [g,setG] = useState({...goals});
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.75)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:999,backdropFilter:"blur(6px)"}}>
      <div style={{background:C.card,border:`1px solid ${C.gold}44`,borderRadius:20,padding:26,width:340}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <span style={{fontSize:17,fontWeight:700,color:C.gold}}>🎯 تعیین اهداف</span>
          <button onClick={onClose} style={{background:"none",border:"none",color:C.muted,fontSize:20,cursor:"pointer"}}>✕</button>
        </div>
        {[
          {key:"targetBalance",label:"هدف موجودی ($)",icon:"💰"},
          {key:"targetWinRate",label:"هدف نرخ برد (%)",icon:"🏆"},
          {key:"targetMonthlyPnL",label:"هدف سود ماهانه ($)",icon:"📈"},
          {key:"maxDailyLoss",label:"حداکثر ضرر روزانه ($)",icon:"🛡️"},
        ].map(({key,label,icon})=>(
          <div key={key} style={{marginBottom:12}}>
            <label style={{display:"block",color:C.muted,fontSize:12,marginBottom:5}}>{icon} {label}</label>
            <input type="number" value={g[key]} onChange={e=>setG({...g,[key]:Number(e.target.value)})}
              style={{width:"100%",background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"10px 14px",color:C.text,fontSize:15,outline:"none",boxSizing:"border-box"}} />
          </div>
        ))}
        <button onClick={()=>{onSave(g);onClose();}}
          style={{width:"100%",padding:13,borderRadius:12,border:"none",background:`linear-gradient(135deg,${C.gold},#f97316)`,color:"#000",fontWeight:700,fontSize:15,cursor:"pointer",marginTop:6,fontFamily:"inherit"}}>
          ذخیره اهداف
        </button>
      </div>
    </div>
  );
};

const ConfirmModal = ({message,onConfirm,onCancel}) => (
  <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.8)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,backdropFilter:"blur(6px)"}}>
    <div style={{background:C.card,border:`1px solid ${C.red}44`,borderRadius:18,padding:28,width:290,textAlign:"center"}}>
      <div style={{fontSize:36,marginBottom:12}}>🗑️</div>
      <div style={{fontWeight:700,fontSize:16,marginBottom:8}}>مطمئنی؟</div>
      <div style={{color:C.muted,fontSize:13,marginBottom:22}}>{message}</div>
      <div style={{display:"flex",gap:10}}>
        <button onClick={onCancel} style={{flex:1,padding:11,borderRadius:10,border:`1px solid ${C.border}`,background:"transparent",color:C.text,cursor:"pointer",fontFamily:"inherit",fontSize:14}}>انصراف</button>
        <button onClick={onConfirm} style={{flex:1,padding:11,borderRadius:10,border:"none",background:C.red,color:"#fff",fontWeight:700,cursor:"pointer",fontFamily:"inherit",fontSize:14}}>حذف</button>
      </div>
    </div>
  </div>
);

export default function TradingJournal() {
  const [modal,setModal] = useState(null);
  const [walletBalance,setWalletBalance] = useState(0);
  const [transactions,setTransactions] = useState([]);
  const [tradeList,setTradeList] = useState([]);
  const [goals,setGoals] = useState({targetBalance:15000,targetWinRate:70,targetMonthlyPnL:1000,maxDailyLoss:200});
  const [tab,setTab] = useState("overview");
  const [delTarget,setDelTarget] = useState(null);

  const handleDW = (amount,note,type) => {
    const delta = type==="deposit"?amount:-amount;
    setWalletBalance(b=>b+delta);
    setTransactions(t=>[{id:Date.now(),type,amount,note,date:new Date().toLocaleDateString("fa-IR")},...t]);
  };

  const handleAddTrade = (form) => {
    setTradeList(prev=>[{
      id:Date.now(),symbol:form.symbol,type:form.type,result:form.result,
      pnl:Number(form.pnl),rr:form.rr?Number(form.rr):null,
      note:form.note,date:new Date().toLocaleDateString("fa-IR"),
    },...prev]);
  };

  const handleDelete = () => {
    if(!delTarget) return;
    if(delTarget.kind==="trade"){
      setTradeList(l=>l.filter(t=>t.id!==delTarget.id));
    } else {
      const tx = transactions.find(t=>t.id===delTarget.id);
      if(tx){ setWalletBalance(b=>b+(tx.type==="deposit"?-tx.amount:tx.amount)); }
      setTransactions(l=>l.filter(t=>t.id!==delTarget.id));
    }
    setDelTarget(null);
  };

  const totalPnL = tradeList.reduce((s,t)=>s+t.pnl,0);
  const wins = tradeList.filter(t=>t.result==="WIN").length;
  const winRate = tradeList.length>0?Math.round((wins/tradeList.length)*100):0;
  const balProg = goals.targetBalance>0?(walletBalance/goals.targetBalance)*100:0;
  const wrProg  = goals.targetWinRate>0?(winRate/goals.targetWinRate)*100:0;

  return (
    <div style={{minHeight:"100vh",background:C.bg,color:C.text,fontFamily:"'Vazirmatn','Segoe UI',sans-serif",direction:"rtl"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300;400;600;700;800&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-thumb{background:#1e2a45;border-radius:99px}
        input::-webkit-inner-spin-button,input::-webkit-outer-spin-button{-webkit-appearance:none}
        select option{background:#161b2e}
        @keyframes fu{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
        .fa{animation:fu .4s ease forwards}
        .row:hover .delbtn{opacity:1!important}
      `}</style>

      {/* Header */}
      <div style={{background:`linear-gradient(180deg,${C.surface},${C.bg})`,borderBottom:`1px solid ${C.border}`,padding:"15px 18px",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:10}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:38,height:38,borderRadius:11,background:`linear-gradient(135deg,${C.accent},${C.purple})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>📒</div>
          <div>
            <div style={{fontWeight:800,fontSize:16}}>Trading Journal</div>
            <div style={{color:C.muted,fontSize:11}}>ژورنال معاملاتی حرفه‌ای</div>
          </div>
        </div>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          <button onClick={()=>setModal("goal")} style={{background:`${C.gold}18`,border:`1px solid ${C.gold}44`,color:C.gold,borderRadius:9,padding:"7px 12px",fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>🎯 اهداف</button>
          <button onClick={()=>setModal("deposit")} style={{background:`${C.green}18`,border:`1px solid ${C.green}44`,color:C.green,borderRadius:9,padding:"7px 12px",fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>+ واریز</button>
          <button onClick={()=>setModal("withdraw")} style={{background:`${C.red}18`,border:`1px solid ${C.red}44`,color:C.red,borderRadius:9,padding:"7px 12px",fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>− برداشت</button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{display:"flex",gap:4,padding:"13px 18px 0",borderBottom:`1px solid ${C.border}`}}>
        {[["overview","📊 نمای کلی"],["trades","📋 معاملات"],["transactions","💳 تراکنش‌ها"]].map(([k,v])=>(
          <button key={k} onClick={()=>setTab(k)}
            style={{background:tab===k?`${C.accent}20`:"none",border:tab===k?`1px solid ${C.accent}55`:"1px solid transparent",color:tab===k?C.accent:C.muted,borderRadius:"9px 9px 0 0",borderBottom:"none",padding:"8px 14px",fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>{v}</button>
        ))}
      </div>

      <div style={{padding:"20px 18px",maxWidth:1100,margin:"0 auto"}}>

        {/* OVERVIEW */}
        {tab==="overview" && (
          <>
            <div style={{display:"flex",gap:11,marginBottom:18,flexWrap:"wrap"}} className="fa">
              <StatCard label="موجودی کل" value={`$${walletBalance.toLocaleString()}`} icon="💰" color={C.accent} progress={balProg} goal={goals.targetBalance} />
              <StatCard label="سود/زیان معاملات" value={`${totalPnL>=0?"+":""}$${totalPnL.toLocaleString()}`} icon="📈" color={totalPnL>=0?C.green:C.red} sub={`از ${tradeList.length} معامله`} />
              <StatCard label="نرخ برد" value={tradeList.length?`${winRate}%`:"—"} icon="🏆" color={winRate>=goals.targetWinRate?C.green:C.gold} progress={wrProg} goal={goals.targetWinRate} />
              <StatCard label="برنده / بازنده" value={tradeList.length?`${wins} / ${tradeList.length-wins}`:"—"} icon="✅" color={C.purple} sub={tradeList.length?`${tradeList.length} معامله کل`:"هنوز معامله‌ای نیست"} />
            </div>

            <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:18,padding:"20px 16px",marginBottom:16}} className="fa">
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
                <div>
                  <div style={{fontWeight:700,fontSize:15}}>منحنی سرمایه</div>
                  <div style={{color:C.muted,fontSize:11,marginTop:2}}>داده نمونه ۶۰ روزه</div>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={210}>
                <AreaChart data={sampleEquity}>
                  <defs>
                    <linearGradient id="eg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={C.accent} stopOpacity={0.4}/>
                      <stop offset="100%" stopColor={C.accent} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.dim} vertical={false}/>
                  <XAxis dataKey="date" tick={{fill:C.muted,fontSize:10}} axisLine={false} tickLine={false} interval={9}/>
                  <YAxis tick={{fill:C.muted,fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`$${(v/1000).toFixed(1)}k`}/>
                  <Tooltip content={<Tip/>}/>
                  <ReferenceLine y={10000} stroke={C.muted} strokeDasharray="4 4"/>
                  <Area type="monotone" dataKey="equity" stroke={C.accent} strokeWidth={2.5} fill="url(#eg)" dot={false}/>
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:18,padding:"20px 16px"}} className="fa">
              <div style={{fontWeight:700,fontSize:15,marginBottom:3}}>سود/زیان ماهانه</div>
              <div style={{color:C.muted,fontSize:11,marginBottom:16}}>داده نمونه</div>
              <ResponsiveContainer width="100%" height={185}>
                <BarChart data={sampleMonthly} barSize={22}>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.dim} vertical={false}/>
                  <XAxis dataKey="month" tick={{fill:C.muted,fontSize:10}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fill:C.muted,fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`$${v}`}/>
                  <Tooltip content={<Tip/>}/>
                  <ReferenceLine y={0} stroke={C.border}/>
                  <Bar dataKey="pnl" radius={[5,5,0,0]} fill={C.green} isAnimationActive={true}/>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {/* TRADES */}
        {tab==="trades" && (
          <div className="fa">
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <div style={{color:C.muted,fontSize:13}}>{tradeList.length} معامله ثبت شده</div>
              <button onClick={()=>setModal("addTrade")}
                style={{background:`linear-gradient(135deg,${C.accent},${C.purple})`,border:"none",color:"#fff",borderRadius:10,padding:"10px 18px",fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
                ➕ ثبت معامله
              </button>
            </div>
            <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:18,overflow:"hidden"}}>
              {tradeList.length===0 ? (
                <div style={{padding:52,textAlign:"center",color:C.muted}}>
                  <div style={{fontSize:50,marginBottom:12}}>📋</div>
                  <div style={{fontSize:15,fontWeight:600,marginBottom:8}}>هنوز معامله‌ای ثبت نشده</div>
                  <div style={{fontSize:13}}>روی «ثبت معامله» کلیک کنید</div>
                </div>
              ) : (
                <div style={{overflowX:"auto"}}>
                  <table style={{width:"100%",borderCollapse:"collapse"}}>
                    <thead>
                      <tr style={{background:C.surface}}>
                        {["نماد","تاریخ","نوع","نتیجه","R:R","سود/زیان",""].map((h,i)=>(
                          <th key={i} style={{padding:"11px 14px",color:C.muted,fontSize:11,fontWeight:600,textAlign:"right"}}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tradeList.map(t=>(
                        <tr key={t.id} className="row" style={{borderTop:`1px solid ${C.border}`}}
                          onMouseEnter={e=>e.currentTarget.style.background=C.surface}
                          onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                          <td style={{padding:"12px 14px",fontWeight:700,fontSize:14}}>{t.symbol}</td>
                          <td style={{padding:"12px 14px",color:C.muted,fontSize:12}}>{t.date}</td>
                          <td style={{padding:"12px 14px"}}>
                            <span style={{background:t.type==="BUY"?`${C.green}20`:`${C.red}20`,color:t.type==="BUY"?C.green:C.red,borderRadius:6,padding:"3px 8px",fontSize:12,fontWeight:700}}>{t.type}</span>
                          </td>
                          <td style={{padding:"12px 14px"}}>
                            <span style={{background:t.result==="WIN"?`${C.green}20`:`${C.red}20`,color:t.result==="WIN"?C.green:C.red,borderRadius:6,padding:"3px 8px",fontSize:12,fontWeight:700}}>{t.result==="WIN"?"✅ برد":"❌ باخت"}</span>
                          </td>
                          <td style={{padding:"12px 14px",color:t.rr!==null&&t.rr>=0?C.green:C.red,fontWeight:600,fontSize:13}}>{t.rr!==null?`${t.rr}R`:"—"}</td>
                          <td style={{padding:"12px 14px",color:t.pnl>=0?C.green:C.red,fontWeight:700,fontSize:14}}>{t.pnl>=0?"+":""}${t.pnl}</td>
                          <td style={{padding:"12px 14px"}}>
                            <button className="delbtn" onClick={()=>setDelTarget({kind:"trade",id:t.id})}
                              style={{opacity:0,background:`${C.red}20`,border:`1px solid ${C.red}44`,color:C.red,borderRadius:7,padding:"5px 9px",fontSize:13,cursor:"pointer",transition:"opacity .2s"}}>🗑️</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TRANSACTIONS */}
        {tab==="transactions" && (
          <div className="fa">
            <div style={{display:"flex",gap:12,marginBottom:16}}>
              <button onClick={()=>setModal("deposit")} style={{flex:1,padding:15,background:`${C.green}15`,border:`2px solid ${C.green}33`,borderRadius:13,color:C.green,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>💰 واریز جدید</button>
              <button onClick={()=>setModal("withdraw")} style={{flex:1,padding:15,background:`${C.red}15`,border:`2px solid ${C.red}33`,borderRadius:13,color:C.red,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>💸 برداشت جدید</button>
            </div>
            <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:18,overflow:"hidden"}}>
              <div style={{padding:"16px 20px",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div style={{fontWeight:700,fontSize:15}}>تراکنش‌های مالی</div>
                <div style={{color:C.accent,fontWeight:700}}>موجودی: ${walletBalance.toLocaleString()}</div>
              </div>
              {transactions.length===0 ? (
                <div style={{padding:50,textAlign:"center",color:C.muted}}>
                  <div style={{fontSize:46,marginBottom:12}}>🏦</div>
                  <div>هنوز تراکنشی ثبت نشده</div>
                </div>
              ) : (
                transactions.map(tx=>(
                  <div key={tx.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"13px 20px",borderTop:`1px solid ${C.border}`}}>
                    <div style={{display:"flex",alignItems:"center",gap:11}}>
                      <div style={{width:36,height:36,borderRadius:10,background:tx.type==="deposit"?`${C.green}20`:`${C.red}20`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15}}>{tx.type==="deposit"?"💰":"💸"}</div>
                      <div>
                        <div style={{fontWeight:600,fontSize:14}}>{tx.type==="deposit"?"واریز":"برداشت"}</div>
                        <div style={{color:C.muted,fontSize:12}}>{tx.note||"بدون توضیح"} · {tx.date}</div>
                      </div>
                    </div>
                    <div style={{display:"flex",alignItems:"center",gap:11}}>
                      <div style={{color:tx.type==="deposit"?C.green:C.red,fontWeight:700,fontSize:16}}>{tx.type==="deposit"?"+":"−"}${tx.amount.toLocaleString()}</div>
                      <button onClick={()=>setDelTarget({kind:"tx",id:tx.id})}
                        style={{background:`${C.red}20`,border:`1px solid ${C.red}44`,color:C.red,borderRadius:7,padding:"5px 9px",fontSize:13,cursor:"pointer"}}>🗑️</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {modal==="deposit"    && <DWModal type="deposit"  balance={walletBalance} onClose={()=>setModal(null)} onSubmit={(a,n)=>handleDW(a,n,"deposit")}/>}
      {modal==="withdraw"   && <DWModal type="withdraw" balance={walletBalance} onClose={()=>setModal(null)} onSubmit={(a,n)=>handleDW(a,n,"withdraw")}/>}
      {modal==="goal"       && <GoalModal goals={goals} onClose={()=>setModal(null)} onSave={setGoals}/>}
      {modal==="addTrade"   && <AddTradeModal onClose={()=>setModal(null)} onAdd={handleAddTrade}/>}
      {delTarget && (
        <ConfirmModal
          message={delTarget.kind==="trade"?"این معامله از تاریخچه حذف می‌شود.":"این تراکنش حذف و موجودی تنظیم می‌شود."}
          onConfirm={handleDelete}
          onCancel={()=>setDelTarget(null)}
        />
      )}
    </div>
  );
}
