import assert from 'node:assert/strict';

// 7a5a375 starts generic machines at cycle 1. Use the visible calculator
// to reproduce the legacy zero-cycle journey without changing other tests.
export async function zeroCycle(click,button){
  await click('#stFields [data-setup-field="c3"] input');
  await button('0','#calcKeys');
  await click('#calcOk');
}

function comparable(value,legacy){
  if(Array.isArray(value))return value.map(x=>comparable(x,legacy));
  if(!value||typeof value!=='object')return value;
  const out=Object.fromEntries(Object.entries(value).map(([k,v])=>[k,comparable(v,legacy)]));
  // 7a5a375 persists the default even when no other setup field was entered.
  if(!legacy && out.setup?.c3===0)delete out.setup.c3;
  // 0238f33 explicitly omits blank hit credit. Keep numeric values, including 0.
  if(legacy && out.type==='hitStart' && out.cr===null)delete out.cr;
  return out;
}

export function assertParity(current,baseline,message){
  assert.deepEqual(comparable(current,false),comparable(baseline,true),message);
}
