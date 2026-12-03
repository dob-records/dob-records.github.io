// CI check: start the installed helper the way Chrome does (native-messaging framing) and expect a protocol-2 answer.
import{spawn}from'node:child_process';
const[launcher,id]=process.argv.slice(2);
const p=spawn('"'+launcher+'" chrome-extension://'+id+'/',{shell:true});
const done=code=>{try{p.stdin.end()}catch{}try{p.kill()}catch{}process.exit(code)};
p.on('error',e=>{console.error('could not start helper: '+e.message);done(1)});
p.stderr.on('data',d=>process.stderr.write(d));
const b=Buffer.from(JSON.stringify({id:1,type:'hello'})),n=Buffer.alloc(4);n.writeUInt32LE(b.length);p.stdin.write(Buffer.concat([n,b]));
let buf=Buffer.alloc(0);const t=setTimeout(()=>{console.error('no answer from helper within 30 s');done(1)},30000);
p.stdout.on('data',d=>{buf=Buffer.concat([buf,d]);if(buf.length>=4&&buf.length>=4+buf.readUInt32LE(0)){clearTimeout(t);const r=JSON.parse(buf.subarray(4,4+buf.readUInt32LE(0)));
 console.log('helper answered: ok='+r.ok+' protocol='+r.result?.protocol+' build='+r.result?.build?.id);done(r.ok&&r.result?.protocol===2?0:1)}});
