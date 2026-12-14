function demo(){
 const time='2026-12-01T01:00:00.000Z';
 return Array.from({length:534},(_,i)=>({id:'demo-'+i,machine:i%2?'架空A':'架空B',startAt:time,endAt:time,events:Array.from({length:i<347?29:28},()=>({type:'memo',at:time,text:'架空'.repeat(65)}))}));
}
module.exports=demo;
