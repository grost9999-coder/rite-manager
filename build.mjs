import fs from 'node:fs';
fs.mkdirSync('dist/server',{recursive:true});
fs.mkdirSync('dist/.openai',{recursive:true});
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
fs.writeFileSync('dist/server/index.js','const html='+JSON.stringify(fs.readFileSync('index.html','utf8'))+';\n'+fs.readFileSync('worker.mjs','utf8'));
