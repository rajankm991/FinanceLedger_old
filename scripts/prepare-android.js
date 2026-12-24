// Prepare the generated local Android project; safe to run again when switching Lite/Full.
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const root = path.join(__dirname,'..');
const run = (cmd,args) => { const r=cp.spawnSync(cmd,args,{cwd:root,stdio:'inherit',shell:process.platform==='win32'}); if(r.status!==0)process.exit(r.status||1); };
const npm = process.platform==='win32'?'npx.cmd':'npx';
run(process.execPath,[path.join(__dirname,'stamp-build.js'),'www']);
run(process.execPath,[path.join(__dirname,'verify-project.js')]);
if(!fs.existsSync(path.join(root,'android','app','src','main','AndroidManifest.xml')))run(npm,['cap','add','android']);
run(process.execPath,[path.join(__dirname,'apply-icons.js')]);
run(process.execPath,[path.join(__dirname,'apply-notif.js')]);
if(process.argv[2]==='debug'){
  const dstDir=path.join(os.homedir(),'.android'),dst=path.join(dstDir,'debug.keystore');
  const src=path.join(root,'resources','debug.keystore');
  fs.mkdirSync(dstDir,{recursive:true});
  // Do not replace a developer's existing signing key behind their back.
  if(!fs.existsSync(dst))fs.copyFileSync(src,dst);
  else if(!fs.readFileSync(dst).equals(fs.readFileSync(src))) console.warn('Existing local debug key retained. It may not install over the GitHub-signed APK. Back up JSON before changing signing keys.');
}
run(npm,['cap','sync','android']);
