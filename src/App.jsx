import { useEffect } from 'react';
import './styles.css';

// Vento de Areia — agencia ficticia de travessias a pe nos Lencois Maranhenses.
// Marcação e efeitos reproduzem a previa aprovada; os efeitos (particulas,
// reveal, countup, marquee, menu mobile, roteiro e acordeao) rodam no useEffect.
export default function App() {
  useEffect(() => {
    const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const limpezas = [];

    /* header: transparente sobre a hero, vidro fosco logo ao comecar a rolar */
    const header = document.getElementById('header');
    const heroFoto = document.getElementById('hero-foto');
    let ticking = false;
    const aoRolar = () => {
      const y = window.scrollY;
      header.classList.toggle('rolou', y > 24);
      if (!reduz && y < window.innerHeight * 1.2) {
        heroFoto.style.transform = 'translateY(' + y * 0.22 + 'px) scale(1.02)';
      }
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(aoRolar); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    aoRolar();
    limpezas.push(() => window.removeEventListener('scroll', onScroll));

    /* menu mobile */
    const menu = document.getElementById('menu-mobile');
    const abrir = document.getElementById('abrir-menu');
    const fechar = document.getElementById('fechar-menu');
    const alternaMenu = (aberto) => {
      menu.classList.toggle('aberto', aberto);
      menu.setAttribute('aria-hidden', String(!aberto));
      abrir.setAttribute('aria-expanded', String(aberto));
      document.body.style.overflow = aberto ? 'hidden' : '';
    };
    const abre = () => alternaMenu(true);
    const fecha = () => alternaMenu(false);
    const onKey = (e) => { if (e.key === 'Escape') alternaMenu(false); };
    abrir.addEventListener('click', abre);
    fechar.addEventListener('click', fecha);
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', fecha));
    document.addEventListener('keydown', onKey);
    limpezas.push(() => {
      abrir.removeEventListener('click', abre);
      fechar.removeEventListener('click', fecha);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    });

    /* marquee (duas copias para loop continuo) */
    const palavras = ['Dunas', 'Lagoas', 'Oásis', 'Redário', 'Céu aberto', 'Silêncio'];
    const metade = palavras.map((p, i) =>
      '<span class="' + (i % 2 ? 'vazado' : '') + '">' + p + ' <span class="ponto">—</span></span>'
    ).join('');
    document.getElementById('marquee').innerHTML = metade + metade;

    /* manifesto: reveal palavra a palavra com blur */
    const manifesto = document.getElementById('manifesto');
    if (!manifesto.querySelector('.palavra')) {
      Array.prototype.slice.call(manifesto.childNodes).forEach((filho) => {
        if (filho.nodeType === 3) {
          const frag = document.createDocumentFragment();
          filho.textContent.split(/(\s+)/).forEach((parte) => {
            if (!parte) return;
            if (/^\s+$/.test(parte)) { frag.appendChild(document.createTextNode(' ')); }
            else {
              const s = document.createElement('span');
              s.className = 'palavra'; s.textContent = parte;
              frag.appendChild(s);
            }
          });
          manifesto.replaceChild(frag, filho);
        } else if (filho.nodeType === 1) {
          const s2 = document.createElement('span');
          s2.className = 'palavra';
          filho.parentNode.insertBefore(s2, filho);
          s2.appendChild(filho);
        }
      });
      manifesto.querySelectorAll('.palavra').forEach((p, i) => {
        p.style.transitionDelay = i * 45 + 'ms';
      });
    }

    /* reveal on scroll */
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('dentro'); io.unobserve(e.target); }
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.reveal, #manifesto').forEach((el) => io.observe(el));
    limpezas.push(() => io.disconnect());

    /* CountUp */
    const ioNum = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        ioNum.unobserve(e.target);
        const alvo = parseInt(e.target.getAttribute('data-conta'), 10);
        if (reduz || alvo === 0) { e.target.textContent = alvo; return; }
        let inicio = null;
        const dur = 1400;
        const passo = (t) => {
          if (!inicio) inicio = t;
          const p = Math.min((t - inicio) / dur, 1);
          const suave = 1 - Math.pow(1 - p, 3);
          e.target.textContent = Math.round(alvo * suave);
          if (p < 1) requestAnimationFrame(passo);
        };
        requestAnimationFrame(passo);
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('[data-conta]').forEach((el) => ioNum.observe(el));
    limpezas.push(() => ioNum.disconnect());

    /* roteiro: hover/toque troca a foto fixa */
    const legendas = [
      'Dia 01 — lagoa no fim da tarde',
      'Dia 02 — o oásis visto de cima',
      'Dia 03 — crista ao entardecer',
      'Dia 04 — chegada a Santo Amaro',
    ];
    const fotos = document.querySelectorAll('.roteiro-foto img');
    const legendaEl = document.getElementById('foto-legenda');
    const contadorEl = document.getElementById('foto-contador');
    const dias = document.querySelectorAll('.dia');
    const ativaDia = (dia) => {
      const i = parseInt(dia.getAttribute('data-foto'), 10);
      dias.forEach((d) => { d.classList.toggle('ativo', d === dia); d.setAttribute('aria-pressed', String(d === dia)); });
      fotos.forEach((f, j) => f.classList.toggle('mostra', j === i));
      legendaEl.textContent = legendas[i];
      contadorEl.textContent = '0' + (i + 1) + ' / 04';
    };
    dias.forEach((dia) => {
      const fn = () => ativaDia(dia);
      dia.addEventListener('mouseenter', fn);
      dia.addEventListener('focus', fn);
      dia.addEventListener('click', fn);
    });

    /* spotlight nos cards e nas linhas do roteiro */
    document.querySelectorAll('.cartao, .dia').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
        el.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
      });
    });

    /* perguntas (acordeao) */
    document.querySelectorAll('.pergunta').forEach((item) => {
      const botao = item.querySelector('button');
      const resposta = item.querySelector('.resposta');
      botao.addEventListener('click', () => {
        const aberta = item.classList.contains('aberta');
        document.querySelectorAll('.pergunta.aberta').forEach((outra) => {
          outra.classList.remove('aberta');
          outra.querySelector('.resposta').style.maxHeight = '0px';
          outra.querySelector('button').setAttribute('aria-expanded', 'false');
        });
        if (!aberta) {
          item.classList.add('aberta');
          resposta.style.maxHeight = resposta.scrollHeight + 'px';
          botao.setAttribute('aria-expanded', 'true');
        }
      });
    });

    /* particulas de areia soprando (canvas sutil) */
    const areia = (id, cor, qtd, opacidade) => {
      const cv = document.getElementById(id);
      if (!cv || reduz) return;
      const ctx = cv.getContext('2d');
      let W = 0, H = 0, graos = [], rodando = true, vivo = true;
      const dimensiona = () => {
        const r = cv.parentElement.getBoundingClientRect();
        W = cv.width = Math.max(320, Math.floor(r.width));
        H = cv.height = Math.max(320, Math.floor(r.height));
      };
      const novoGrao = (inicial) => ({
        x: inicial ? Math.random() * W : -10,
        y: Math.random() * H,
        r: 0.7 + Math.random() * 1.9,
        v: 0.5 + Math.random() * 1.7,
        fase: Math.random() * Math.PI * 2,
        amp: 6 + Math.random() * 22,
      });
      dimensiona();
      for (let i = 0; i < qtd; i++) graos.push(novoGrao(true));
      window.addEventListener('resize', dimensiona);
      const obs = new IntersectionObserver((e) => { rodando = e[0].isIntersecting; });
      obs.observe(cv);
      let t = 0;
      const desenha = () => {
        if (!vivo) return;
        requestAnimationFrame(desenha);
        if (!rodando) return;
        t += 0.012;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = cor;
        graos.forEach((g, i) => {
          g.x += g.v;
          const y = g.y + Math.sin(t * 2 + g.fase) * g.amp * 0.14 - g.x * 0.012;
          if (g.x > W + 12) graos[i] = novoGrao(false);
          ctx.globalAlpha = opacidade * (0.45 + 0.55 * Math.abs(Math.sin(g.fase + t)));
          ctx.beginPath();
          ctx.ellipse(g.x, y, g.r * 2.6, g.r * 0.62, -0.12, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
      };
      desenha();
      limpezas.push(() => { vivo = false; obs.disconnect(); window.removeEventListener('resize', dimensiona); });
    };
    areia('areia-hero', '#FFE9C9', 90, 0.5);
    areia('areia-escura', '#F4E7CD', 70, 0.42);

    return () => limpezas.forEach((fn) => fn());
  }, []);

  return (
    <>
      <header id="header">
        <div className="barra">
          <a className="logo" href="#inicio" aria-label="Vento de Areia — início">
            <svg viewBox="0 0 48 30" fill="none" aria-hidden="true"><path d="M2 26C12 8 24 4 34 12c4 3.2 8 4.6 12 4.6" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round"/><path d="M6 28.5c9-6 19-7.4 28-3.4" stroke="#E87722" strokeWidth="3.4" strokeLinecap="round"/></svg>
            <span>Vento de Areia<small>Travessias · Lençóis</small></span>
          </a>
          <nav className="desktop" aria-label="Navegação principal">
            <a href="#travessia">A travessia</a>
            <a href="#roteiro">Roteiro</a>
            <a href="#levar">O que levar</a>
            <a href="#temporada">Temporada</a>
            <a className="btn btn-sol header-cta" href="https://wa.me/5598970012213?text=Ol%C3%A1!%20Quero%20saber%20mais%20sobre%20a%20travessia%20a%20p%C3%A9%20da%20Vento%20de%20Areia%2C%20de%20Barreirinhas%20a%20Santo%20Amaro." target="_blank" rel="noopener">Reservar vaga</a>
          </nav>
          <button className="burger" id="abrir-menu" aria-label="Abrir menu" aria-expanded="false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M3 6h18M3 12h12M3 18h18"/></svg>
          </button>
        </div>
      </header>

      <div className="menu-mobile" id="menu-mobile" aria-hidden="true">
        <div className="topo">
          <span className="logo"><svg viewBox="0 0 48 30" fill="none" aria-hidden="true"><path d="M2 26C12 8 24 4 34 12c4 3.2 8 4.6 12 4.6" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round"/><path d="M6 28.5c9-6 19-7.4 28-3.4" stroke="#E87722" strokeWidth="3.4" strokeLinecap="round"/></svg><span>Vento de Areia</span></span>
          <button className="fechar" id="fechar-menu" aria-label="Fechar menu">✕</button>
        </div>
        <nav aria-label="Menu">
          <a href="#travessia">A travessia <span>01</span></a>
          <a href="#roteiro">Roteiro <span>02</span></a>
          <a href="#levar">O que levar <span>03</span></a>
          <a href="#temporada">Temporada <span>04</span></a>
        </nav>
        <div className="rodape-menu">
          <a className="btn btn-sol" href="https://wa.me/5598970012213?text=Ol%C3%A1!%20Quero%20saber%20mais%20sobre%20a%20travessia%20a%20p%C3%A9%20da%20Vento%20de%20Areia%2C%20de%20Barreirinhas%20a%20Santo%20Amaro." target="_blank" rel="noopener">Chamar no WhatsApp
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15m-6-7 7 7-7 7"/></svg></a>
          <p className="mono" style={{color:'#9FC6CC'}}>Barreirinhas → Santo Amaro · Jun–Set</p>
        </div>
      </div>

      <main id="inicio">
  
        <section className="hero">
          <img className="hero-foto" id="hero-foto" src="/assets/hero.webp" alt="Dunas brancas dos Lençóis Maranhenses com uma lagoa turquesa entre elas, sob céu azul profundo" fetchPriority="high" />
          <div className="hero-veu"></div>
          <canvas id="areia-hero" aria-hidden="true"></canvas>
          <div className="hero-conteudo">
            <p className="mono hero-eyebrow">Barreirinhas → Santo Amaro · Travessia a pé</p>
            <h1>
              <span className="linha"><span>Atravesse os</span></span>
              <span className="linha"><span>Lençóis no</span></span>
              <span className="linha"><span>ritmo do <em className="serif-i">vento.</em></span></span>
            </h1>
            <p className="hero-sub">Quatro dias caminhando entre dunas e lagoas, dormindo em rede nos oásis de quem mora dentro do parque. Sem pressa, sem multidão — só o grupo, o guia e o céu mudando de cor.</p>
            <div className="hero-acoes">
              <a className="btn btn-sol" href="https://wa.me/5598970012213?text=Ol%C3%A1!%20Quero%20saber%20mais%20sobre%20a%20travessia%20a%20p%C3%A9%20da%20Vento%20de%20Areia%2C%20de%20Barreirinhas%20a%20Santo%20Amaro." target="_blank" rel="noopener">Quero atravessar
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15m-6-7 7 7-7 7"/></svg></a>
              <a className="btn btn-fantasma" href="#roteiro">Ver o roteiro</a>
            </div>
          </div>
          <div className="ficha">
            <div className="ficha-in">
              <div><b>4 <em className="serif-i">dias</em></b><span>de caminhada</span></div>
              <div><b>±50 km</b><span>distância aproximada</span></div>
              <div><b>Até 8</b><span>pessoas por grupo</span></div>
              <div><b>Jun–Set</b><span>lagoas cheias</span></div>
            </div>
          </div>
        </section>

  
        <div className="marquee" aria-hidden="true">
          <div className="marquee-trilho" id="marquee"></div>
        </div>

  
        <section className="secao" id="travessia">
          <p className="mono rotulo"><b>01</b> A travessia</p>
          <div className="manifesto-grade">
            <p className="manifesto" id="manifesto">De carro, os Lençóis são um passeio. A pé, viram uma <em className="serif-i">travessia</em> — o silêncio entre uma lagoa e outra, o banho no meio do caminho, a rede armada quando o sol cai.</p>
            <div className="reveal">
              <p className="manifesto-nota">Saímos de <strong>Barreirinhas</strong> ainda com a areia fria e só pisamos em <strong>Santo Amaro</strong> quatro dias depois. No meio, três noites em oásis dentro do parque — Baixa Grande, Queimada dos Britos e Betânia — com comida caseira de quem vive ali e céu sem nenhuma luz da cidade.</p>
              <div className="assinatura">
                <img src="/assets/caminhante.webp" alt="Caminhante de mochila atravessando uma crista de duna" />
                <p className="mono" style={{color:'var(--lagoa)'}}>Guia local credenciado<br /><span style={{color:'var(--sol-escuro)'}}>grupo pequeno, sempre</span></p>
              </div>
            </div>
          </div>
        </section>

  
        <section className="secao" id="roteiro" style={{paddingTop:'0'}}>
          <p className="mono rotulo"><b>02</b> Roteiro dia a dia</p>
          <div className="roteiro-cab reveal">
            <h2>Quatro dias,<br />três <em className="serif-i">oásis,</em><br />um só caminho</h2>
            <p>As distâncias mudam com o vento e com o nível das lagoas — por isso são aproximadas. O que não muda: sair cedo, parar para banho e chegar com luz no redário.</p>
          </div>
          <div className="roteiro-grade">
            <div id="dias">
              <button className="dia ativo" data-foto="0" aria-pressed="true">
                <span className="num">01</span>
                <span>
                  <h3>Barreirinhas → <em className="serif-i">Baixa Grande</em></h3>
                  <p>Transfer até a entrada do parque e primeiros quilômetros de duna. Parada longa para banho no fim da tarde e primeira noite de rede, com jantar na casa da família que recebe o grupo.</p>
                  <span className="meta mono"><span>±12 km</span><span>Pernoite: redário</span><span>Banho de lagoa</span></span>
                </span>
                <span className="seta">→</span>
              </button>
              <button className="dia" data-foto="1" aria-pressed="false">
                <span className="num">02</span>
                <span>
                  <h3>Baixa Grande → <em className="serif-i">Queimada dos Britos</em></h3>
                  <p>O dia mais bonito para muita gente: lagoas em sequência e o verde do oásis aparecendo de longe. Café reforçado antes de sair e ritmo tranquilo, com paradas sempre que a água chama.</p>
                  <span className="meta mono"><span>±14 km</span><span>Pernoite: redário</span><span>Pôr do sol na crista</span></span>
                </span>
                <span className="seta">→</span>
              </button>
              <button className="dia" data-foto="2" aria-pressed="false">
                <span className="num">03</span>
                <span>
                  <h3>Queimada dos Britos → <em className="serif-i">Betânia</em></h3>
                  <p>Trecho de dunas mais altas e lagoas mais fundas. É o dia de guardar energia, beber água aos poucos e deixar o celular no fundo da mochila — aqui o sinal simplesmente não chega.</p>
                  <span className="meta mono"><span>±13 km</span><span>Pernoite: redário</span><span>Sem sinal de celular</span></span>
                </span>
                <span className="seta">→</span>
              </button>
              <button className="dia" data-foto="3" aria-pressed="false">
                <span className="num">04</span>
                <span>
                  <h3>Betânia → <em className="serif-i">Santo Amaro</em></h3>
                  <p>Última manhã de areia, banho de despedida e chegada a Santo Amaro no começo da tarde. Tempo de almoçar com calma antes do retorno — ou de ficar mais uma noite por lá.</p>
                  <span className="meta mono"><span>±11 km</span><span>Chegada: início da tarde</span><span>Banho de despedida</span></span>
                </span>
                <span className="seta">→</span>
              </button>
            </div>
            <figure className="roteiro-foto reveal">
              <div className="quadro">
                <img className="mostra" src="/assets/lagoa-por-do-sol.webp" alt="Lagoa em forma de S entre dunas ao pôr do sol, com grupo na crista" />
                <img src="/assets/oasis-aereo.webp" alt="Vista aérea de oásis verde entre dunas, com fileira de caminhantes na crista" />
                <img src="/assets/grupo-crista.webp" alt="Grupo em silhueta sobre a crista de uma duna ao entardecer" />
                <img src="/assets/santo-amaro.webp" alt="Lagoa de águas claras cercada por dunas em Santo Amaro" />
              </div>
              <figcaption className="mono"><span id="foto-legenda">Dia 01 — lagoa no fim da tarde</span><b id="foto-contador">01 / 04</b></figcaption>
            </figure>
          </div>
        </section>

  
        <section className="secao" style={{paddingTop:'0'}}>
          <p className="mono rotulo"><b>03</b> No caminho</p>
          <div className="bento">
            <article className="cartao c1 reveal">
              <img src="/assets/lagoa-gaivota.webp" alt="Lagoa turquesa de águas rasas entre dunas brancas em Santo Amaro" loading="lazy" />
              <div className="legenda"><h3>Banho no meio<br />do <em className="serif-i">caminho</em></h3><span className="mono">Lagoas de chuva</span></div>
            </article>
            <article className="cartao c2 reveal">
              <img src="/assets/oasis-aereo.webp" alt="Oásis verde entre dunas visto de cima, com caminhantes em fila na crista" loading="lazy" />
              <div className="legenda"><h3>Oásis onde<br />a gente <em className="serif-i">dorme</em></h3><span className="mono">Redário + jantar</span></div>
            </article>
            <article className="cartao c3 reveal">
              <img src="/assets/grupo-crista.webp" alt="Grupo caminhando em silhueta sobre a crista da duna ao entardecer" loading="lazy" />
              <div className="legenda"><h3>Crista ao<br /><em className="serif-i">entardecer</em></h3><span className="mono">Fim de tarde</span></div>
            </article>
            <article className="cartao c4 reveal">
              <img src="/assets/lagoa-emendadas.webp" alt="Lagoas emendadas refletindo o céu entre dunas dos Lençóis" loading="lazy" />
              <div className="legenda"><h3>Água até<br />onde a vista <em className="serif-i">alcança</em></h3><span className="mono">Jun–Set</span></div>
            </article>
            <article className="cartao c5 reveal">
              <p className="mono" style={{color:'#FFC98A'}}>Regra da casa</p>
              <p className="grande">Ninguém<br />fica para<br /><em className="serif-i">trás.</em></p>
              <p>O ritmo é do grupo, não do relógio. Quem cansa, para. Quem quer banho, entra. A travessia só anda quando todo mundo anda junto.</p>
            </article>
          </div>
        </section>

  
        <section className="numeros" aria-label="A travessia em números">
          <div className="numeros-in">
            <div className="numero reveal"><p className="valor"><span data-conta="50">0</span><sup> km</sup></p><p>de areia entre Barreirinhas e Santo Amaro, aproximadamente</p></div>
            <div className="numero reveal"><p className="valor"><span data-conta="3">0</span><sup> noites</sup></p><p>dormindo em rede nos oásis, com jantar e café da manhã</p></div>
            <div className="numero reveal"><p className="valor"><span data-conta="8">0</span><sup> máx.</sup></p><p>pessoas por saída — grupo pequeno de propósito</p></div>
            <div className="numero reveal"><p className="valor"><span data-conta="0">0</span><sup> sinal</sup></p><p>de celular no meio do parque. E é exatamente esse o ponto</p></div>
          </div>
        </section>

  
        <section className="secao" id="levar">
          <p className="mono rotulo"><b>04</b> O que levar</p>
          <div className="levar-grade">
            <div className="levar-intro reveal">
              <h2>Mochila<br /><em className="serif-i">leve,</em><br />passo solto</h2>
              <p>Tudo o que você leva, você carrega na areia fofa. A meta é uma mochila enxuta, de até uns 6 kg — o resto a gente resolve nos oásis.</p>
              <a className="btn btn-tinta" href="https://wa.me/5598970012213?text=Ol%C3%A1!%20Vou%20fazer%20a%20travessia%20da%20Vento%20de%20Areia%20e%20quero%20a%20lista%20completa%20do%20que%20levar." target="_blank" rel="noopener">Pedir a lista completa
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15m-6-7 7 7-7 7"/></svg></a>
            </div>
            <div className="lista-levar">
              <div className="item-levar reveal"><span className="n">01</span><div><h3>Mochila de 20–30 L</h3><p>Com capa ou saco interno: a areia entra em tudo, sem exceção.</p></div></div>
              <div className="item-levar reveal"><span className="n">02</span><div><h3>2 litros de água</h3><p>Reabastecemos nos oásis. Garrafa reutilizável, nada de descartável.</p></div></div>
              <div className="item-levar reveal"><span className="n">03</span><div><h3>Chapéu e protetor</h3><p>O sol rebate na areia branca. Protetor reaplicado a cada parada.</p></div></div>
              <div className="item-levar reveal"><span className="n">04</span><div><h3>Roupa leve + banho</h3><p>Camisa de manga longa fina protege mais que qualquer creme.</p></div></div>
              <div className="item-levar reveal"><span className="n">05</span><div><h3>Saco estanque</h3><p>Para celular, documento e uma muda seca de roupa.</p></div></div>
              <div className="item-levar reveal"><span className="n">06</span><div><h3>Lanterna de cabeça</h3><p>O redário é escuro de verdade — e o céu, absurdamente estrelado.</p></div></div>
              <div className="item-levar reveal"><span className="n">07</span><div><h3>Chinelo para o oásis</h3><p>Na duna, muita gente prefere caminhar descalço. No oásis, chinelo.</p></div></div>
              <div className="item-levar reveal"><span className="n">08</span><div><h3>Remédio pessoal</h3><p>E um casaco fino: de madrugada, na rede, o vento esfria.</p></div></div>
            </div>
          </div>
        </section>

  
        <section className="escura" id="temporada">
          <canvas id="areia-escura" aria-hidden="true"></canvas>
          <div className="secao">
            <p className="mono rotulo"><b style={{color:'#FFC98A'}}>05</b> Temporada e grupo</p>
            <div className="temp-grade">
              <div className="temp-texto reveal">
                <h2>Lagoa cheia<br />tem <em className="serif-i">calendário</em></h2>
                <p>As lagoas são de chuva: enchem no primeiro semestre e vão secando depois. <strong>De junho a setembro</strong> é quando a travessia encontra água em praticamente todo o caminho — fora dessa janela, a gente conversa antes e só sai se fizer sentido.</p>
                <div className="meses" style={{marginTop:'2.2rem'}} aria-label="Meses da temporada">
                  <div className="mes"><b>Mai</b><span>Enchendo</span></div>
                  <div className="mes cheio"><b>Jun</b><span>Cheias</span></div>
                  <div className="mes cheio"><b>Jul</b><span>Cheias</span></div>
                  <div className="mes cheio"><b>Ago</b><span>Cheias</span></div>
                  <div className="mes cheio"><b>Set</b><span>Baixando</span></div>
                  <div className="mes"><b>Out</b><span>Secando</span></div>
                </div>
                <p>Saídas em datas combinadas com o grupo, sempre com guia local credenciado. Se o vento ou a chuva pedirem, o roteiro se ajusta — segurança vem antes do plano.</p>
              </div>
              <div className="regras reveal">
                <div className="regra"><span className="n">8</span><div><h3>Grupo pequeno</h3><p>No máximo oito pessoas por saída. Dá para ouvir o vento e conhecer todo mundo pelo nome.</p></div></div>
                <div className="regra"><span className="n">3</span><div><h3>Noites com moradores</h3><p>Dormimos e comemos nas casas dos oásis. O dinheiro da travessia fica com quem vive no parque.</p></div></div>
                <div className="regra"><span className="n">0</span><div><h3>Zero lixo no caminho</h3><p>Tudo o que entra com o grupo sai com o grupo. Garrafa reutilizável é item obrigatório.</p></div></div>
                <div className="regra"><span className="n">1</span><div><h3>Um ritmo só</h3><p>Sem corrida e sem disputa de foto. Quem quer só o pôr do sol, a gente indica o passeio de carro.</p></div></div>
              </div>
            </div>
          </div>
        </section>

  
        <section className="secao">
          <p className="mono rotulo"><b>06</b> Antes de ir</p>
          <h2 className="reveal" style={{margin:'2.4rem 0 3rem'}}>Perguntas de<br />quem <em className="serif-i">nunca foi</em></h2>
          <div id="perguntas">
            <div className="pergunta">
              <button aria-expanded="false">Preciso ter preparo físico de atleta?<span className="mais">+</span></button>
              <div className="resposta"><p>Não. São cerca de 11 a 14 km por dia em areia, em ritmo de conversa e com paradas para banho. Quem caminha com regularidade e aguenta um dia inteiro de passeio costuma ir bem. Se tiver alguma limitação, conta pra gente antes — a gente avalia junto, sem constrangimento.</p></div>
            </div>
            <div className="pergunta">
              <button aria-expanded="false">Como é dormir em redário?<span className="mais">+</span></button>
              <div className="resposta"><p>É dormir em rede, num espaço coberto na casa da família do oásis, com banheiro simples e jantar caseiro. Não é hotel — e é justamente aí que mora a graça: silêncio, céu estrelado e acordar com café passado na hora.</p></div>
            </div>
            <div className="pergunta">
              <button aria-expanded="false">O que está incluído na travessia?<span className="mais">+</span></button>
              <div className="resposta"><p>Guia local credenciado durante todo o percurso, as três noites em redário com jantar e café da manhã, e o transfer de Barreirinhas até a entrada do parque. Bebidas, almoços fora dos oásis e o retorno de Santo Amaro são combinados à parte — tudo fechado no WhatsApp antes da saída, sem surpresa.</p></div>
            </div>
            <div className="pergunta">
              <button aria-expanded="false">E se eu quiser ir sozinho ou em casal?<span className="mais">+</span></button>
              <div className="resposta"><p>Pode. A gente monta a saída com quem estiver na data ou combina uma travessia privativa para o seu grupo. Chama no WhatsApp com as datas que você tem em mente que a gente responde com as opções reais.</p></div>
            </div>
          </div>
        </section>

  
        <section className="cta">
          <img className="fundo" src="/assets/sol-lagoa.webp" alt="Sol laranja se pondo sobre dunas e uma lagoa estreita nos Lençóis" loading="lazy" />
          <div className="cta-veu"></div>
          <div className="cta-in reveal">
            <p className="mono">Próximas saídas · Jun–Set</p>
            <h2 style={{marginTop:'1.2rem'}}>A areia já está <em className="serif-i">chamando.</em></h2>
            <p>Conta pra gente suas datas e quantas pessoas vão. Respondemos com as saídas disponíveis e tudo o que você precisa saber antes de amarrar a mochila.</p>
            <div className="acoes">
              <a className="btn btn-sol" href="https://wa.me/5598970012213?text=Ol%C3%A1!%20Quero%20atravessar%20os%20Len%C3%A7%C3%B3is%20a%20p%C3%A9%20com%20a%20Vento%20de%20Areia.%20Pode%20me%20passar%20as%20pr%C3%B3ximas%20sa%C3%ADdas%3F" target="_blank" rel="noopener">Falar no WhatsApp
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15m-6-7 7 7-7 7"/></svg></a>
              <a className="btn btn-claro" href="#roteiro">Rever o roteiro</a>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="rodape-in">
          <div className="rodape-topo">
            <p className="rodape-marca">Vento<br />de <em className="serif-i">Areia</em></p>
            <div className="rodape-links">
              <div>
                <span className="mono">Navegar</span>
                <a href="#travessia">A travessia</a>
                <a href="#roteiro">Roteiro</a>
                <a href="#levar">O que levar</a>
                <a href="#temporada">Temporada</a>
              </div>
              <div>
                <span className="mono">Contato</span>
                <a href="https://wa.me/5598970012213?text=Ol%C3%A1!%20Quero%20saber%20mais%20sobre%20a%20travessia%20a%20p%C3%A9%20da%20Vento%20de%20Areia." target="_blank" rel="noopener">Chamar no WhatsApp</a>
                <a href="#inicio">Barreirinhas · Maranhão</a>
              </div>
            </div>
          </div>
          <div className="rodape-base">
            <p className="conceito">Conceito de demonstração — Vento de Areia é uma agência fictícia criada para teste de design. Roteiro, distâncias e datas são ilustrativos.</p>
            <p className="mono">2°45′S · 43°07′W — Lençóis Maranhenses</p>
          </div>
        </div>
      </footer>

      <a className="wa-float" href="https://wa.me/5598970012213?text=Ol%C3%A1!%20Quero%20saber%20mais%20sobre%20a%20travessia%20a%20p%C3%A9%20da%20Vento%20de%20Areia%2C%20de%20Barreirinhas%20a%20Santo%20Amaro." target="_blank" rel="noopener" aria-label="Conversar no WhatsApp">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
      </a>
    </>
  );
}
