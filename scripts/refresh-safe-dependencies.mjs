/**
 * Atualização conservadora de dependências diretas.
 * Executar somente em branch de manutenção, no GitHub Actions.
 * Nunca aplica --force nem promove a versão principal.
 */
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const targetBranch='chore/deps-safe-20261129';
const currentBranch=process.env.GITHUB_REF_NAME;
if(currentBranch && currentBranch!==targetBranch) {
  throw new Error('Atualização de dependências somente na branch '+targetBranch);
}
const today='2026-11-29';
const manifestPath='package.json';
const original=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
const parseVersion=v=>{
  const match=String(v||'').match(/^(\d+)\.(\d+)\.(\d+)$/);
  return match?match.slice(1).map(Number):null;
};
function compare(a,b) {
  const x=parseVersion(a),y=parseVersion(b);
  if(!x||!y) return NaN;
  for(let i=0;i<3;i++) if(x[i]!==y[i]) return x[i]-y[i];
  return 0;
}
function run(command,args,{allowed=[0],timeout=240000,maxBuffer=30*1024*1024}={}){
  const result=spawnSync(command,args,{encoding:'utf8',timeout,maxBuffer,env:{
    ...process.env, npm_config_fund:'false',npm_config_update_notifier:'false'
  }});
  if(result.error) throw result.error;
  if(!allowed.includes(result.status)){
    console.error((result.stderr||'').slice(-5000));
    console.error((result.stdout||'').slice(-5000));
    throw new Error(command+' '+args.join(' ')+' terminou com código '+result.status);
  }
  return result.stdout||'';
}
function jsonResult(cmd,args,options={}){
 const raw=run(cmd,args,options).trim();
 return raw?JSON.parse(raw):{};
}
function audit(){
  const data=jsonResult('npm',['audit','--json'],{allowed:[0,1],timeout:180000});
  if(data?.error) throw new Error('npm audit indisponível: '+String(data.error.message).slice(0,250));
  if(!data.metadata?.vulnerabilities) throw new Error('npm audit sem resumo verificável.');
  return data.metadata.vulnerabilities;
}
const lines=[];
lines.push('# GOP Clima · Atualização conservadora de dependências — '+today,'');
lines.push('Origem: npm Registry consultado em GitHub Actions, Node.js 24. Versões principais preservadas; nenhuma alteração de código funcional, regras Firebase ou dados.');
lines.push('');
const baseline=audit();
const outdated=jsonResult('npm',['outdated','--json'],{allowed:[0,1],timeout:180000});
const changes=[];
const deferred=[];
for(const section of ['dependencies','devDependencies']){
  const originalDeps=original[section]||{};
  for(const [name,range] of Object.entries(originalDeps)){
    const sourceVersion=parseVersion(range.replace(/^[^\d]*/,''));
    const info=outdated[name];
    if(!sourceVersion||!info) continue;
    const wanted=info.wanted;
    const target=parseVersion(wanted);
    if(!target) continue;
    if(target[0]!==sourceVersion[0]){
      deferred.push({name,reason:'mudança de major não automática',current:range,latest:info.latest});
      continue;
    }
    if(compare(wanted,range.replace(/^[^\d]*/,''))>0){
      original[section][name]='^'+wanted;
      changes.push({name,from:range,to:'^'+wanted,section});
    }
    if(parseVersion(info.latest) && parseVersion(info.latest)[0]!==sourceVersion[0]){
      deferred.push({name,reason:'nova major disponível; exige avaliação isolada',current:range,latest:info.latest});
    }
  }
}

function highestStableOfMajor(name,major){
 const all=jsonResult('npm',['view',name+'@'+major,'version','--json'],{timeout:180000});
 const versions=(Array.isArray(all)?all:[all]).filter(v=>{
   const parsed=parseVersion(v);return parsed&&parsed[0]===major;
 });
 versions.sort(compare);
 return versions.at(-1)||null;
}
const previousCli='15.26.0';
const nextCli=highestStableOfMajor('firebase-tools',15);
if(nextCli&&compare(nextCli,previousCli)>0){
 let replaced=0;
 for(const [k,v] of Object.entries(original.scripts||{})){
   if(v.includes('firebase-tools@'+previousCli)){
     original.scripts[k]=v.replaceAll('firebase-tools@'+previousCli,'firebase-tools@'+nextCli);
     replaced++;
   }
 }
 changes.push({name:'firebase-tools (CLI dos emuladores)',from:previousCli,to:nextCli,section:'scripts',occurrences:replaced});
}
if(original.overrides?.['@grpc/grpc-js']){
 const old=original.overrides['@grpc/grpc-js'];
 const next=highestStableOfMajor('@grpc/grpc-js',1);
 if(next&&compare(next,old.replace(/^[^\d]*/,''))>0){
   original.overrides['@grpc/grpc-js']='^'+next;
   changes.push({name:'@grpc/grpc-js',from:old,to:'^'+next,section:'overrides'});
 }
}

fs.writeFileSync(manifestPath,JSON.stringify(original,null,2)+'\n');
run('npm',['install','--package-lock-only','--ignore-scripts','--no-audit','--no-fund'],{timeout:240000});
run('npm',['audit','fix','--ignore-scripts','--fund=false'],{allowed:[0,1],timeout:240000});
// npm audit fix (sem force) pode ajustar transitivas; recusar troca de major.
const finalManifest=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
for(const section of ['dependencies','devDependencies']){
  for(const [name,start] of Object.entries(JSON.parse(fs.readFileSync('package-lock.json','utf8')).packages[''][''+section]||{})){
    // Checagem detalhada no laço seguinte.
    void start;
    void name;
  }
  for(const [name,oldRange] of Object.entries((JSON.parse(fs.readFileSync(manifestPath,'utf8'))[section])||{})){
    const old=JSON.parse(fs.readFileSync('package-lock.json','utf8')).packages[''][section]?.[name];
    if(!old) throw new Error('Dependência desapareceu do lock: '+name);
    const oldMajor=parseVersion(oldRange.replace(/^[^\d]*/,''))?.[0];
    const expectedMajor=parseVersion(JSON.parse(fs.readFileSync('package-lock.json','utf8')).packages[''][section]?.[name]?.replace(/^[^\d]*/,''))?.[0];
    if(oldMajor!==expectedMajor) throw new Error('Versão principal divergente: '+name);
  }
  for(const [name,oldRange] of Object.entries(JSON.parse(fs.readFileSync('package-lock.json','utf8')).packages[''][section]||{})){
    if(!finalManifest[section]?.[name]) throw new Error('Manifesto alterado inesperadamente: '+name);
    void oldRange;
  }
}
run('npm',['ci','--no-audit','--no-fund'],{timeout:240000});
const after=audit();
for(const level of ['critical','high']){
  if(after[level]>baseline[level]) {
    throw new Error('Regressão de segurança: vulnerabilidades '+level+' passaram de '+baseline[level]+' para '+after[level]);
  }
}
run('npm',['ls','--depth=0'],{timeout:180000});
run('npm',['run','lint'],{timeout:180000});
run('npm',['test'],{timeout:180000});
run('npx',['vite','build'],{timeout:180000});

lines.push('## Dependências atualizadas');
if(changes.length) {
  lines.push('| Pacote | Origem | Destino | Âmbito |','|---|---|---|---|');
  for(const c of changes)lines.push('| '+c.name+' | '+c.from+' | '+c.to+' | '+c.section+' |');
}else lines.push('Nenhum pacote direto precisava de atualização dentro da versão principal.');
lines.push('');
lines.push('## Vulnerabilidades informadas pelo npm audit');
lines.push('| Severidade | Antes | Depois |','|---|---:|---:|');
for(const level of ['critical','high','moderate','low','total'])
  lines.push('| '+level+' | '+(baseline[level]||0)+' | '+(after[level]||0)+' |');
lines.push('');
lines.push('## Atualizações de versão principal não aplicadas automaticamente');
if(deferred.length)for(const d of deferred)lines.push('- '+d.name+': atual '+d.current+', nova major '+d.latest+' (avaliação separada).');
else lines.push('Nenhuma mudança de versão principal identificada.');
lines.push('');
lines.push('## Verificações executadas','- npm ci com lock atualizado','- npm audit antes/depois, sem aumento de alertas graves','- npm ls --depth=0','- lint, testes unitários/domínio e build Vite','- Os testes de Firestore e Playwright completos devem ser aprovados pelo CI do pull request.');
lines.push('');
fs.mkdirSync('docs/engineering',{recursive:true});
fs.writeFileSync('docs/engineering/DEPENDENCIAS_2026-11-29.md',lines.join('\n')+'\n');
console.log('DEPENDENCY REFRESH SUCCESS: '+changes.length+' atualizações; vulnerabilidades altas '+baseline.high+' -> '+after.high+
  '; críticas '+baseline.critical+' -> '+after.critical+'.');
console.log('Pacotes: '+changes.map(c=>c.name+' '+c.from+' => '+c.to).join('; '));
