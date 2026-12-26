import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
let h=read('index.html').replace(/<link rel="stylesheet" href="(.*?)">/,(_,p)=>'<style>'+read(p.split('?')[0]).replaceAll('../assets/','assets/')+'</style>').replace(/<script src="(.*?)"><\/script>/g,(_,p)=>'<script>\n'+read(p.split('?')[0])+'\n</script>');
// Reuse embedded CSS images in every view.
const urls=new Map();
h=h.replace(/url\('(?:assets\/art\/[\w-]+\.webp)'\)/g,str=>{
 if(!urls.has(str))urls.set(str,'--picture-'+urls.size);
 return 'var('+urls.get(str)+')';
});
h=h.replace('<style>','<style>:root{'+Array.from(urls,([url,k])=>k+':'+url+';').join('')+'}');
h=h.replace(/assets\/[\w/-]+\.(?:webp|woff|mp3)/g,p=>'data:'+({webp:'image/webp',woff:'font/woff',mp3:'audio/mpeg'})[p.split('.').pop()]+';base64,'+fs.readFileSync(p).toString('base64'));
h=h.replace('</head>', '<!--\n'+read('assets/fonts/OFL.txt')+'\n--></head>');
fs.mkdirSync('out',{recursive:true});fs.writeFileSync('out/Christmas_in_Pieces.html',h);console.log('Standalone',Buffer.byteLength(h));
