'use strict';
// Private input/output only. Never upload the resulting source to the site repository.
const integrate=require('./bridge.cjs');
module.exports=function buildWorker(source){
 const parts=source.trimEnd().split(',screen=');
 const anchor="if(req.method==='GET'&&u.pathname==='/'){";
 if(parts.length!==2||parts[0].split(anchor).length!==2||!parts[0].includes("u.pathname!=='/verify'")||!parts[1].endsWith(';'))throw Error('Unexpected Worker version');
 const html=JSON.parse(parts[1].slice(0,-1));
 const gate=parts[0].replace(anchor,"if(req.method==='GET'&&(u.pathname==='/'||u.pathname==='/receive')){");
 return gate+',screen='+JSON.stringify(integrate(html))+';';
};
