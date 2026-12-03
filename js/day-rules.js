/* Calendar dates are civil dates in Japan, never device-local instants. */
(function(root){
  'use strict';
  const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
  function dateParts(value){
    if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
    const [year,month,day]=value.split('-').map(Number),d=new Date(value+'T00:00:00Z');
    return year>=1&&d.getUTCFullYear()===year&&d.getUTCMonth()+1===month&&d.getUTCDate()===day?{year,month,day,weekday:d.getUTCDay()}:null;
  }
  function valid(rule){
    if(!rule||typeof rule!=='object')return false;
    for(const key of ['from','to'])if(rule[key]!==undefined&&!dateParts(rule[key]))return false;
    if(rule.from&&rule.to&&rule.from>rule.to)return false;
    const list=(a,min,max)=>Array.isArray(a)&&a.length>0&&a.every(n=>integer(n,min,max));
    switch(rule.kind){
      case 'date':return !!dateParts(rule.date);
      case 'monthlyDays':return list(rule.days,1,31);
      case 'monthlyNthWeekday':return integer(rule.n,1,5)&&integer(rule.weekday,0,6);
      case 'dayDigit':return list(rule.digits,0,9);
      case 'yearly':return integer(rule.month,1,12)&&integer(rule.day,1,31)&&!!dateParts('2000-'+String(rule.month).padStart(2,'0')+'-'+String(rule.day).padStart(2,'0'));
      default:return false;
    }
  }
  function matches(rule,dateStr){
    const d=dateParts(dateStr);if(!d||!valid(rule)||(rule.from&&dateStr<rule.from)||(rule.to&&dateStr>rule.to))return false;
    switch(rule.kind){
      case 'date':return rule.date===dateStr;
      case 'monthlyDays':return rule.days.includes(d.day);
      case 'monthlyNthWeekday':return rule.n===Math.ceil(d.day/7)&&rule.weekday===d.weekday;
      case 'dayDigit':return rule.digits.includes(d.day%10);
      case 'yearly':return rule.month===d.month&&rule.day===d.day;
      default:return false;
    }
  }
  const eventsFor=(data,shop,date,canon=x=>x)=>(Array.isArray(data?.shopEvents)?data.shopEvents:[]).filter(e=>e&&canon(e.shop)===canon(shop)&&matches(e.rule,date));
  const specialDaysFor=(data,date)=>(Array.isArray(data?.specialDays)?data.specialDays:[]).filter(e=>e&&matches(e.rule,date));
  root.DayRules=Object.freeze({matches,eventsFor,specialDaysFor,valid});
})(typeof window==='undefined'?globalThis:window);
