(function(root,factory){const c=factory();if(typeof module!=='undefined')module.exports=c;else root.Budget=c})(typeof globalThis!=='undefined'?globalThis:this,()=>{
function totals(m){const income=m.salary===null||m.salary===undefined?null:m.salary+(m.spv||0);const fixed=m.charges.reduce((s,c)=>s+c.amount,0);const extras=m.expenses.reduce((s,e)=>s+e.amount,0);const available=income===null?null:income-fixed-extras-m.margin;const savings=available===null?null:Math.round(Math.max(0,available)*.7);return{income,fixed,extras,available,savings,fun:available===null?null:Math.max(0,available)-savings}}
function money(s){if(String(s).trim()==='')return null;const n=Number(String(s).replace(',','.'));return Number.isFinite(n)&&n>=0&&n<=1000000?Math.round(n*100):null}
function euros(c){if(c===null||c===undefined)return 'À renseigner';return new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:c%100===0?0:2,maximumFractionDigits:2}).format(c/100)}
const months=['2026-11','2026-12','2027-01','2027-02','2027-03'];
function label(k){const [y,m]=k.split('-');const l=new Intl.DateTimeFormat('fr-FR',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(+y,+m-1,1)));return l[0].toUpperCase()+l.slice(1)}
function seed(){const charges=[{id:'home',name:'Logement et maison',kind:'Communes',amount:45000},{id:'utilities',name:'Énergie et eau',kind:'Communes',amount:11000},{id:'subscriptions',name:'Abonnements',kind:'Personnelles',amount:8500},{id:'transport',name:'Transport et assurances',kind:'Personnelles',amount:20500},{id:'food',name:'Courses',kind:'Personnelles',amount:15000}];const m=(salary,spv,expenses)=>({salary,spv,margin:10000,charges:charges.map(x=>({...x})),expenses});const expense=(id,name,amount,category)=>({id,name,amount,category});return {selected:'2027-01',data:{'2026-11':m(260000,0,[expense('n1','Sortie',11000,'Loisirs'),expense('n2','Équipement',7000,'Achats')]),'2026-12':m(280000,15000,[expense('d1','Cadeaux',23000,'Achats'),expense('d2','Restaurant',9000,'Loisirs')]),'2027-01':m(265000,15000,[expense('j1','Restaurant',6500,'Loisirs'),expense('j2','Équipement',8500,'Achats')]),'2027-02':m(265000,15000,[]),'2027-03':m(265000,15000,[])}}}
function validateImport(v){
 if(!v||v.schema!=='mon-budget-v1'||v.mode!=='personal'||!v.data||typeof v.data!=='object'||Array.isArray(v.data))throw Error('Fichier de budget non reconnu.');
 const keys=Object.keys(v.data).sort();
 if(!keys.length||keys.length>120||!keys.includes(v.selected)||keys.some(k=>!/^\d{4}-(0[1-9]|1[0-2])$/.test(k)))throw Error('Mois invalides.');
 const amount=x=>Number.isSafeInteger(x)&&x>=0&&x<=100000000;
 const nullable=x=>x===null||amount(x);
 const text=x=>typeof x==='string'&&x.length<=180&&x.trim().length>0;
 const clean={schema:'mon-budget-v1',mode:'personal',selected:v.selected,data:{}};
 for(const k of keys){const m=v.data[k];if(!m||!nullable(m.salary)||!nullable(m.spv)||!amount(m.margin)||!Array.isArray(m.charges)||!Array.isArray(m.expenses)||m.charges.length>200||m.expenses.length>1000)throw Error('Données mensuelles invalides.');
 const read=(items,kind)=>{const ids=new Set();return items.map(x=>{if(!x||!text(x.id)||!/^[-a-zA-Z0-9_]{1,120}$/.test(x.id)||!text(x.name)||!amount(x.amount)||ids.has(x.id))throw Error('Ligne invalide ou dupliquée.');ids.add(x.id);const c={id:x.id,name:x.name,amount:x.amount};if(kind==='charge'){if(!['Communes','Personnelles'].includes(x.kind))throw Error('Type de charge invalide.');c.kind=x.kind}else{c.category=text(x.category)?x.category:'Autre'}return c})};
 clean.data[k]={salary:m.salary,spv:m.spv,margin:m.margin,charges:read(m.charges,'charge'),expenses:read(m.expenses,'expense'),forecast:!!m.forecast,incomeUnverified:!!m.incomeUnverified};
 }
 return clean;
}
return{totals,money,euros,months,label,seed,validateImport}
});
