/* Randeree’s X Swirl’d – shared menu data and helpers */
const CFG={shop:"Randeree’s X Swirl’d",wa:"27722448378",pin:"1234"};
const SAUCES=["Chocolate","Caramel","Biscoff","White Chocolate","Strawberry"];
const SPEC=["Pistachio","Nutella","Kinder Bueno"];
const TOPS=["Flake","Nuts","Sprinkles","Oreo Crumble","Biscoff Crumble","Kataifi"];
const SW=["Vanilla","Chocolate","Mixed"];
const ADD=[{k:"Extra sauce",p:10,c:SAUCES},{k:"Topping",p:10,c:TOPS},{k:"Speciality sauce",p:20,c:SPEC}];
const CATS=["Scoops & Swirls","Signature","Sundaes","Shakes & Freezos"];
const M=[
{c:0,e:"🍨",n:"1 Scoop",d:"Home made ice cream, flavour of your choice",p:50,add:1,free:"Flavour (tell us in notes)"},
{c:0,e:"🍨",n:"2 Scoops",d:"Two home made scoops",p:90,add:1,free:"Flavours (tell us in notes)"},
{c:0,e:"🍦",n:"Swirl",d:"Soft serve in a sugar cone or cup",p:30,add:1,o:[{k:"Flavour",c:SW,r:1},{k:"Served in",c:["Sugar cone","Cup"],r:1}]},
{c:0,e:"🍡",n:"Mini Cone Palette – 3 cones",d:"Mini scoops on mini sugar cones",p:80},
{c:0,e:"🍡",n:"Mini Cone Palette – 5 cones",d:"Mini scoops on mini sugar cones",p:120},
{c:1,e:"🍦",n:"The Scoop & Swirl",d:"1 scoop home made + 1 swirl soft serve + sauce + topping",p:100,o:[{k:"Swirl",c:SW,r:1},{k:"Sauce",c:SAUCES,r:1},{k:"Topping",c:TOPS,r:1}]},
{c:1,e:"🧇",n:"Swirl’d Nachos",d:"Crisp wafer nachos layered with soft serve, luxe sauces & toppings",p:120,o:[{k:"Sauce",c:SAUCES,r:1}]},
{c:1,e:"🍰",n:"Malva Dream",d:"Warm malva pudding with a scoop or swirl, sauce & topping",p:120,o:[{k:"Ice cream",c:["Scoop","Swirl"],r:1},{k:"Sauce",c:SAUCES,r:1},{k:"Topping",c:TOPS,r:1}]},
{c:1,e:"🍫",n:"Brownie Affair",d:"Warm brownie with a scoop or swirl, sauce & topping",p:120,o:[{k:"Ice cream",c:["Scoop","Swirl"],r:1},{k:"Sauce",c:SAUCES,r:1},{k:"Topping",c:TOPS,r:1}]},
{c:2,e:"🍫",n:"Ferrero Indulgence",d:"Ferrero Rocher & chocolate flake ice cream, chocolate sauce, nutella, flake, Ferrero pieces",p:120},
{c:2,e:"🍓",n:"Strawberry Dream",d:"Vanilla & strawberry ice cream, strawberry & white choc sauce, Tennis biscuit, meringue",p:120},
{c:2,e:"🥜",n:"Pistachio Royale",d:"Pistachio & toasted almond ice cream, pistachio sauce, white chocolate, crushed almonds & pistachios",p:120},
{c:2,e:"🍪",n:"Lotus Bliss",d:"Lotus & toasted almond ice cream, Biscoff sauce, white chocolate, Biscoff crumble",p:120},
{c:2,e:"🍨",n:"Ferrero Rocher Sundae",d:"Speciality sundae",p:120},
{c:2,e:"💚",n:"Dubai Choc Brownie Sundae",d:"Speciality sundae",p:120},
{c:2,e:"🍫",n:"Triple Choc Brownie Sundae",d:"Speciality sundae",p:120},
{c:2,e:"🍬",n:"Kinder Bueno Sundae",d:"Speciality sundae",p:120},
{c:2,e:"🍪",n:"Cookie Crumble",d:"Sundae",p:90},
{c:2,e:"🍪",n:"Oreo Crumble",d:"Sundae",p:90},
{c:2,e:"🍪",n:"Biscoff Crumble",d:"Sundae",p:90},
{c:3,e:"🥤",n:"Milkshake",d:"Classic milkshake",p:60,o:[{k:"Flavour",c:["Vanilla","Chocolate","Strawberry"],r:1}]},
{c:3,e:"🥤",n:"Gourmet Milkshake",d:"Lotus, Ferrero or Raffaello",p:80,o:[{k:"Flavour",c:["Lotus","Ferrero","Raffaello"],r:1}]},
{c:3,e:"🧊",n:"Freezo",d:"Icy frozen drink",p:50,o:[{k:"Flavour",c:["Coffee","Chocolate","Fruity"],r:1}]}
];
const DEFAULT_HOURS={0:["16:00","21:00"],1:["16:00","21:00"],2:["16:00","21:00"],3:["16:00","21:00"],4:["16:00","21:00"],5:["16:00","21:00"],6:["16:00","21:00"]};
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
async function loadSettings(){
  let base={};
  try{const r=await fetch("settings.json",{cache:"no-store"});if(r.ok)base=await r.json()}catch(e){}
  const local=store.get("swirld_settings",null);
  return Object.assign({prices:{},soldOut:[],hours:DEFAULT_HOURS,banner:"",override:""},base,local||{});
}
const DN=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const toM=t=>{const[a,b]=t.split(":");return +a*60+ +b};
const f12=t=>{let[h,m]=t.split(":").map(Number);const p=h>=12?"pm":"am";h=h%12||12;return h+(m?":"+String(m).padStart(2,"0"):"")+" "+p};
function nowSA(){
  const p=new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Johannesburg",weekday:"short",hour:"2-digit",minute:"2-digit",hour12:false}).formatToParts(new Date());
  const g=t=>p.find(x=>x.type===t).value;
  return{d:DN.indexOf(g("weekday")),m:(+g("hour")%24)*60+ +g("minute")};
}
function shopStatus(S,at){
  if(S.override==="closed")return{open:false,text:"🔴 Closed today"};
  if(S.override==="open")return{open:true,text:"🟢 Open now"};
  const {d,m}=at||nowSA(),h=S.hours?.[d];
  if(h&&m>=toM(h[0])&&m<toM(h[1])){const left=toM(h[1])-m;return{open:true,text:left<=45?`🟡 Closing soon · ${f12(h[1])}`:`🟢 Open now · until ${f12(h[1])}`}}
  if(h&&m<toM(h[0]))return{open:false,text:`🔴 Closed · opens today ${f12(h[0])}`};
  for(let i=1;i<=7;i++){const n=S.hours?.[(d+i)%7];if(n)return{open:false,text:`🔴 Closed · opens ${i===1?"tomorrow":DN[(d+i)%7]} ${f12(n[0])}`}}
  return{open:false,text:"🔴 Closed"};
}
function hoursHtml(S){return "🕓 "+[1,2,3,4,5,6,0].map(d=>{const h=S.hours?.[d];return DN[d]+" "+(h?f12(h[0])+"–"+f12(h[1]):"Closed")}).join(" · ")}
