import { useState, useEffect } from 'react'

export default function App() {
  // 1. DATA PERSISTENCE: Pull data from browser memory on load
  const [budget, setBudget] = useState(() => {
    const saved = localStorage.getItem("my_budget");
    return saved ? parseFloat(saved) : 2000;
  });

  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem("my_expenses");
    return saved ? JSON.parse(saved) : [];
  });

  // Form states
  const [itemName, setItemName] = useState(""); 
  const [amount, setAmount] = useState("");   

  // 2. AUTO-SAVE: Save to memory every time budget or expenses change
  useEffect(() => {
    localStorage.setItem("my_expenses", JSON.stringify(expenses));
    localStorage.setItem("my_budget", budget.toString());
  }, [expenses, budget]);

  // 3. CALCULATIONS
  const totalSpent = expenses.reduce((sum, item) => sum + item.value, 0);
  const remainingBudget = budget - totalSpent;
  
  const getDaysElapsed = () => {
    if (expenses.length === 0) return 1;
    const dates = expenses.map(e => new Date(e.fullDate).getTime());
    const firstDay = Math.min(...dates);
    const today = new Date().getTime();
    const diff = Math.ceil((today - firstDay) / (1000 * 60 * 60 * 24));
    return diff || 1; 
  };

  const daysElapsed = getDaysElapsed();
  const dailyRate = totalSpent / daysElapsed;
  const daysLeft = dailyRate > 0 ? Math.floor(remainingBudget / dailyRate) : "---";

  const addExpense = (e) => {
    e.preventDefault();
    if (!amount || !itemName) return;
    const newEntry = { 
      id: Date.now(), 
      name: itemName, 
      value: parseFloat(amount), 
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
      fullDate: new Date().toISOString()
    };
    setExpenses([newEntry, ...expenses]);
    setAmount("");
    setItemName("");
  };

  return (
    <div className="min-h-screen bg-[#0f172a] p-4 md:p-10 flex justify-center font-sans text-slate-200">
      <div className="w-full max-w-lg lg:max-w-xl">
        
        {/* BUDGET CONTROL */}
        <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 px-2">
          <div className="w-full sm:w-auto">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-1">Total Limit</p>
            <input 
              type="number" 
              value={budget} 
              onChange={(e) => setBudget(parseFloat(e.target.value) || 0)}
              className="text-3xl font-light bg-transparent border-b border-slate-800 outline-none focus:border-emerald-500 transition-colors w-full sm:w-40 pb-1" 
            />
          </div>
          <div className="text-left sm:text-right">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-1">Utilization</p>
            <p className="text-2xl font-medium text-slate-300 italic">{totalSpent.toLocaleString()}</p>
          </div>
        </div>

        {/* PREDICTION CARD */}
        <div className="bg-gradient-to-br from-emerald-500 to-teal-700 rounded-[2rem] md:rounded-[3rem] p-6 md:p-12 shadow-[0_20px_50px_rgba(16,185,129,0.2)] mb-10 text-slate-900">
          <h2 className="text-emerald-900/60 text-[10px] md:text-[12px] font-black uppercase tracking-[0.3em] mb-2 text-center sm:text-left">Runway Days</h2>
          <div className="text-7xl sm:text-8xl md:text-[130px] lg:text-[150px] leading-none font-black tracking-tighter mb-8 text-center sm:text-left">
            {daysLeft}
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white/20 backdrop-blur-md rounded-2xl p-5 relative">
            <div className="text-center sm:text-left">
              <p className="text-emerald-900 text-[9px] font-bold uppercase tracking-wider">Burn Rate</p>
              <p className="text-xl md:text-2xl font-black tracking-tight">{dailyRate.toFixed(1)} <span className="text-[10px] opacity-60">/DAY</span></p>
            </div>
            <div className="text-center sm:text-right">
              <p className="text-emerald-900 text-[9px] font-bold uppercase tracking-wider">Available</p>
              <p className="text-xl md:text-2xl font-black tracking-tight">{remainingBudget.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* INPUT FORM */}
        <form onSubmit={addExpense} className="space-y-4 mb-12">
          <input 
            type="text" 
            placeholder="What was the purchase?" 
            value={itemName} 
            onChange={(e) => setItemName(e.target.value)}
            className="w-full bg-slate-800/50 p-5 rounded-2xl border border-slate-700 outline-none focus:border-emerald-500 focus:bg-slate-800 transition-all text-base placeholder:text-slate-600" 
          />
          <div className="flex flex-col sm:flex-row gap-3">
            <input 
              type="number" 
              placeholder="Amount" 
              value={amount} 
              onChange={(e) => setAmount(e.target.value)}
              className="flex-1 bg-slate-800/50 p-5 rounded-2xl border border-slate-700 outline-none focus:border-emerald-500 focus:bg-slate-800 transition-all text-base" 
            />
            <button className="w-full sm:w-auto bg-emerald-500 text-emerald-950 px-10 py-5 sm:py-0 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-400 active:scale-95 transition-all">
              Log Expense
            </button>
          </div>
        </form>

        {/* TRANSACTION LOG */}
        <div className="flex justify-between items-center mb-6 px-2">
          <h3 className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.2em]">Transaction Log</h3>
          <button onClick={() => {if(window.confirm('Delete all data?')) setExpenses([])}} className="text-[9px] font-bold text-slate-700 hover:text-red-400 transition-colors uppercase tracking-widest">Reset All</button>
        </div>
        
        <div className="space-y-3 pb-10">
          {expenses.map((item) => (
            <div key={item.id} className="bg-slate-800/30 p-5 rounded-2xl flex justify-between items-center border border-slate-800/50 hover:border-emerald-500/30 transition-all group">
              <div className="flex flex-col">
                <span className="font-medium text-slate-300 text-sm md:text-base mb-1">{item.name}</span>
                <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tighter">{item.date}</span>
              </div>
              <div className="flex items-center gap-5">
                <span className="font-mono text-emerald-500 font-bold text-lg tracking-tighter">{item.value.toLocaleString()}</span>
                <button onClick={() => setExpenses(expenses.filter(e => e.id !== item.id))} className="text-slate-700 hover:text-red-500 transition-all">✕</button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}