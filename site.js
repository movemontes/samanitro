import { monta } from './painel.js';
const raiz = document.documentElement, painel = document.getElementById('painel'), topo = document.querySelector('.topo');
const rola = () => topo.classList.toggle('solto', scrollY > 30); addEventListener('scroll', rola, { passive: true }); rola();
// a pagina pega a cor da chama
let antes = ''; painel.addEventListener('luz', ({ detail: { cor, forca } }) => { const c = cor.map(q => Math.round(q * 255)).join(' '), n = c + forca.toFixed(2); if (n === antes) return; antes = n; raiz.style.setProperty('--fogo', c); raiz.style.setProperty('--forca', forca.toFixed(2)); });
const dica = document.getElementById('dica'), semPainel = () => { dica.textContent = 'O painel do SamaNitro.'; };
monta(painel).then(p => { if (!p) semPainel(); else window.nitro = p; }).catch(e => { console.error(e); painel.classList.remove('pronto'); semPainel(); });
const copiar = document.getElementById('copiar'); copiar.onclick = async () => { const c = document.getElementById('comando'); try { await navigator.clipboard.writeText(c.textContent); copiar.textContent = 'Copiado'; } catch { getSelection().selectAllChildren(c); copiar.textContent = 'Aperte ⌘C'; } setTimeout(() => copiar.textContent = 'Copiar', 2500); };
fetch('https://api.github.com/repos/movemontes/samanitro/releases/latest').then(r => r.ok ? r.json() : null).then(r => { if (r) document.getElementById('versao').textContent = `Versão atual: ${r.tag_name.replace('v', '')}.`; }).catch(() => {});
