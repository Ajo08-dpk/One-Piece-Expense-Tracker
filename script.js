// One Piece Expense Tracker - final deployable static version
function $id(id){return document.getElementById(id);}
function showToast(msg, timeout=2500){
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  $id('toast').appendChild(t);
  setTimeout(()=>{ t.style.opacity=0; setTimeout(()=>t.remove(),400); }, timeout);
}
let expenses = [];
const STORAGE_KEY = 'onePieceExpenses_v1';
function loadExpenses(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if(raw){ try{ expenses = JSON.parse(raw); }catch(e){ expenses=[]; } }
  renderTable();
  updateStats();
  updateChart();
}
function saveExpenses(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses)); }
const form = $id('expense-form');
form.addEventListener('submit', (e)=>{
  e.preventDefault();
  const date = $id('date').value;
  const category = $id('category').value;
  const description = $id('description').value.trim();
  const amount = parseFloat($id('amount').value);
  const type = document.querySelector('input[name="type"]:checked').value;
  if(!date || !category || !description || !amount || amount<=0){ showToast('Please complete form with valid values'); return; }
  const expense = { id: Date.now(), date, category, description, amount, type };
  expenses.push(expense);
  saveExpenses();
  renderTable();
  updateStats();
  updateChart();
  showToast('⚓ Expense added!');
  triggerChar();
  form.reset();
  $id('date').value = new Date().toISOString().split('T')[0];
});
function renderTable(){
  const tbody = document.querySelector('#expense-table tbody');
  tbody.innerHTML='';
  expenses.forEach((exp, idx)=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td class="p-2">${idx+1}</td>
      <td class="p-2">${exp.date}</td>
      <td class="p-2">${exp.category}</td>
      <td class="p-2">${exp.description}</td>
      <td class="p-2">₿${parseFloat(exp.amount).toFixed(2)}</td>
      <td class="p-2">${exp.type}</td>
      <td class="p-2"><button data-id="${exp.id}" class="del-btn px-2 py-1 bg-red-100 rounded">Delete</button></td>`;
    tbody.appendChild(tr);
  });
  document.querySelectorAll('.del-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = Number(btn.getAttribute('data-id'));
      expenses = expenses.filter(e=>e.id!==id);
      saveExpenses();
      renderTable();
      updateStats();
      updateChart();
      showToast('🗑️ Expense removed');
      triggerChar();
    });
  });
}
function calculateTotals(){
  const totals = { daily:0, weekly:0, monthly:0, total:0 };
  expenses.forEach(e=>{
    const a = Number(e.amount)||0;
    if(e.type==='Daily') totals.daily+=a;
    if(e.type==='Weekly') totals.weekly+=a;
    if(e.type==='Monthly') totals.monthly+=a;
    totals.total+=a;
  });
  return totals;
}
function updateStats(){
  const t = calculateTotals();
  $id('total-daily').textContent = '₿' + t.daily.toFixed(2);
  $id('total-weekly').textContent = '₿' + t.weekly.toFixed(2);
  $id('total-monthly').textContent = '₿' + t.monthly.toFixed(2);
  $id('grand-total').textContent = '₿' + t.total.toFixed(2);
}
let pieChart=null;
function getCategoryData(){
  const categories = { Food:0, Transport:0, Entertainment:0, Others:0 };
  expenses.forEach(e=>{ categories[e.category] = (categories[e.category]||0) + Number(e.amount||0); });
  return categories;
}
function updateChart(){
  const data = getCategoryData();
  const ctx = document.getElementById('pieChart').getContext('2d');
  const chartData = { labels: Object.keys(data), datasets:[{ data: Object.values(data) }] };
  if(pieChart){ pieChart.data = chartData; pieChart.update(); return; }
  pieChart = new Chart(ctx, { type:'pie', data: chartData, options:{ responsive:true, plugins:{legend:{position:'bottom'}} } });
}
$id('download-pdf').addEventListener('click', ()=>{
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.setFontSize(14);
  doc.text('🏴‍☠️ One Piece Expense Report', 14, 20);
  doc.setFontSize(10);
  doc.text('Report Generated: ' + new Date().toLocaleString(), 14, 28);
  const totals = calculateTotals();
  doc.text(`Total Daily: ₿${totals.daily.toFixed(2)}`, 14, 36);
  doc.text(`Total Weekly: ₿${totals.weekly.toFixed(2)}`, 14, 42);
  doc.text(`Total Monthly: ₿${totals.monthly.toFixed(2)}`, 14, 48);
  const tableData = expenses.map((e, idx)=>[idx+1, e.date, e.category, e.description, '₿'+Number(e.amount).toFixed(2), e.type]);
  doc.autoTable({ head:[['#','Date','Category','Description','Amount','Type']], body:tableData, startY:60, theme:'striped' });
  doc.save(`expense-report-${new Date().toISOString().split('T')[0]}.pdf`);
  showToast('📄 PDF downloaded');
  triggerChar();
});
$id('reset-all').addEventListener('click', ()=>{
  if(confirm('Clear all data?')){
    expenses=[];
    saveExpenses();
    renderTable();
    updateStats();
    updateChart();
    showToast('All data cleared');
    triggerChar();
  }
});
// Lottie: using Luffy & Chopper public JSON assets (if you later want local files, replace with local paths)
const LUFFY_SRC = 'https://assets4.lottiefiles.com/private_files/lf30_t4oyqmvb.json';
const CHOPPER_SRC = 'https://assets5.lottiefiles.com/packages/lf20_yvkok161.json';
const lottiePlayer = $id('lottiePlayer');
const fallback = $id('fallback');
let currentChar = 'luffy';
function setCharacter(name){
  currentChar = name;
  try{
    if(name==='luffy'){ lottiePlayer.setAttribute('src', LUFFY_SRC); lottiePlayer.style.display='block'; fallback.classList.add('hidden'); }
    else { lottiePlayer.setAttribute('src', CHOPPER_SRC); lottiePlayer.style.display='block'; fallback.classList.add('hidden'); }
  }catch(e){ lottiePlayer.style.display='none'; fallback.classList.remove('hidden'); }
}
setCharacter('luffy');
function triggerChar(){ const el = $id('floating-char'); el.classList.add('bounce'); setTimeout(()=>el.classList.remove('bounce'),700); try{ lottiePlayer.play(); }catch(e){} }
$id('floating-char').addEventListener('click', ()=>{ setCharacter(currentChar==='luffy' ? 'chopper' : 'luffy'); showToast('Switched character: ' + (currentChar==='luffy'?'Chopper':'Luffy')); });
document.addEventListener('DOMContentLoaded', ()=>{ $id('date').value = new Date().toISOString().split('T')[0]; loadExpenses(); window.addEventListener('scroll', ()=>{ const s = window.scrollY; document.getElementById('parallax').style.transform = `translateY(${s*0.2}px)`; }); });
